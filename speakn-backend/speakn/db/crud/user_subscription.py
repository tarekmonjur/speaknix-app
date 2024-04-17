from datetime import datetime, timedelta
from typing import Any, Dict, Optional, Tuple

import stripe
from fastapi import HTTPException, status
from sqlalchemy import and_, func, or_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from speakn.db.crud.character_usage import (
    create_or_update_character_usage,
    get_character_usage_for_current_subscription,
)
from speakn.db.crud.user_subscription_helpers import (
    check_character_usage,
    prepare_subscription_data,
)
from speakn.db.exceptions import DatabaseError
from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription
from speakn.db.models.voices import Voice
from speakn.db.utils import get_model_dict
from speakn.services.payments.subscriptions import StripeSubscriptionHandler
from speakn.services.payments.utils.subscription_constants import (
    FreePlanDetails,
    SubscriptionStatus,
    get_free_plan_data,
)
from speakn.web.api.exceptions import (
    CharacterUsageNotFoundError,
    SubscriptionInactiveError,
)


def get_first_active_subscription_id(active_subscriptions: list) -> Optional[str]:
    """
    Get the ID of the first active subscription in a list of subscriptions.

    :param active_subscriptions: A list of active subscriptions.
    :type active_subscriptions: list
    :return: The ID of the first active subscription, or None if the list is empty.
    :rtype: Optional[str]
    """
    return active_subscriptions[0]["id"] if active_subscriptions else None


async def get_voice_count(
    db: AsyncSession,
    user_id: str,
    voice_limit: int,
) -> Dict[str, int]:
    """
    Get the voice count and remaining voices.

    :param db: AsyncSession object representing the database session.
    :param user_id: str representing the user ID.
    :param voice_limit: int representing the maximum number of voices allowed
                        for the user.
    :return: A dictionary containing the voice count and the remaining voices.
    """
    voice_count = await get_user_voice_count(db, user_id)
    return calculate_voices_data(voice_limit, voice_count)


async def get_user_voice_count(db: AsyncSession, user_id: str) -> int:
    """
    Get the number of voices associated with a user.

    :param db: AsyncSession object representing the database session
    :param user_id: str representing the user ID
    :return: int representing the number of voices associated with the user
    """
    stmt = (
        select(func.count())
        .where(Voice.user_id == user_id)
        .filter(and_(~Voice.is_common, ~Voice.is_deleted))
    )
    result = await db.execute(stmt)
    return result.scalar_one() or 0


def calculate_voices_data(voice_limit: int, voice_count: int) -> Dict[str, int]:
    """
    Calculate the number of voices used, remaining and the total voice limit.

    :param voice_limit: The maximum number of voices allowed.
    :type voice_limit: int
    :param voice_count: The current number of voices used.
    :type voice_count: int
    :return: A dictionary containing the voice limit, voices used and voices remaining.
    :rtype: dict
    """
    voices_used = min(voice_count, voice_limit)
    voices_remaining = voice_limit - voices_used
    return {
        "voice_limit": voice_limit,
        "voices_used": voices_used,
        "voices_remaining": voices_remaining,
    }


async def fetch_subscription_data_for_user(
    db: AsyncSession,
    user_id: str,
    stripe_customer_id: str,
) -> Dict[str, Any]:
    """
    Fetches subscription data for a given user.

    :param db: AsyncSession object representing the database session
    :type db: AsyncSession
    :param user_id: ID of the user whose subscription data is to be fetched
    :type user_id: str
    :param stripe_customer_id: ID of the Stripe customer associated with the user
    :type stripe_customer_id: str
    :return: A dictionary containing the subscription data for the user
    :rtype: Dict[str, Any]
    :raises HTTPException: If there is an unexpected error
    """
    try:
        (
            user_subscription,
            char_usage,
            stripe_subscription,
        ) = await get_or_create_subscription(db, user_id, stripe_customer_id)

        voice_usage = await get_voice_count(
            db=db,
            user_id=user_id,
            voice_limit=user_subscription.voice_limit,
        )

        return prepare_subscription_data(
            user_subscription,
            char_usage,
            voice_usage,
            stripe_subscription,
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def get_or_create_subscription(
    db: AsyncSession,
    user_id: str,
    stripe_customer_id: str,
) -> Tuple[UserSubscription, CharacterUsage, Optional[stripe.Subscription]]:
    """
    Get or create a user subscription.

    :param db: AsyncSession object representing the database session
    :param user_id: str representing the user's ID
    :param stripe_customer_id: str representing the user's Stripe customer ID
    :raises SubscriptionInactiveError: If user has no active Stripe subscription
    :return: A tuple containing the user subscription, character usage
             and Stripe
    """
    user_subscription = await get_user_active_subscription(
        db=db,
        user_id=user_id,
        subscription_status=SubscriptionStatus.ACTIVE,
    )
    if not user_subscription:
        raise SubscriptionInactiveError("User has no active subscription")
    char_usage = await get_character_usage(user_subscription, db)

    stripe_subscription = await get_stripe_subscription(stripe_customer_id)

    if not user_subscription and user_subscription.status == SubscriptionStatus.FREE:
        if stripe_subscription:
            await process_and_update_subscription(
                user_id=user_id,
                subscription=stripe_subscription,
                db=db,
            )
        else:
            raise SubscriptionInactiveError("User has no active subscription")

    check_character_usage(char_usage)

    return user_subscription, char_usage, stripe_subscription


async def get_character_usage(
    user_subscription: UserSubscription,
    db: AsyncSession,
) -> CharacterUsage:
    """
    Get the character usage for the current subscription.

    :param user_subscription: The user subscription.
    :param db: AsyncSession object representing the database session.
    :return: The character usage for the current subscription.
    :raises CharacterUsageNotFoundError: If user does not have an active
                                         character usage record.
    """
    char_usage = await get_character_usage_for_current_subscription(
        db=db,
        user_subscription=user_subscription,
    )

    if not char_usage:
        raise CharacterUsageNotFoundError(
            "User does not have an active character usage record",
        )

    return char_usage


async def get_stripe_subscription(
    stripe_customer_id: str,
) -> Optional[stripe.Subscription]:
    """
    Get the Stripe subscription for the given customer ID.

    :param stripe_customer_id: The Stripe customer ID.
    :return: The Stripe subscription.
    """
    stripe_subscriptions = StripeSubscriptionHandler.list_subscriptions(
        stripe_customer_id,
        limit=1,
    )["data"]

    if stripe_subscriptions:
        return stripe_subscriptions[0]

    return None


async def process_and_update_subscription(
    user_id: str,
    subscription: stripe.Subscription,
    db: AsyncSession,
) -> None:
    """
    Process and update the user subscription.

    :param user_id: The user ID.
    :param subscription: The Stripe subscription.
    :param db: AsyncSession object representing the database session.
    """
    (
        user_subscription,
        char_usage,
    ) = await StripeSubscriptionHandler.process_and_update_subscription(
        user_id=user_id,
        subscription=subscription,
    )
    await commit_subscription_data(db, user_subscription, char_usage)


async def commit_subscription_data(
    db: AsyncSession,
    user_subscription: UserSubscription,
    char_usage: CharacterUsage,
) -> Tuple[UserSubscription, CharacterUsage]:
    """
    Commits the given user subscription and character usage data to the database.

    :param db: The database session to use.
    :type db: AsyncSession
    :param user_subscription: The user subscription data to commit.
    :type user_subscription: UserSubscription
    :param char_usage: The character usage data to commit.
    :type char_usage: CharacterUsage
    :return: A tuple containing the committed user subscription
             and character usage data.
    :rtype: Tuple[UserSubscription, CharacterUsage]
    :raises DatabaseError: If there was an error committing
                           the data to the database.
    """
    try:
        user_subscription = await create_or_update_user_subscription(
            db,
            user_subscription,
        )
        char_usage = await create_or_update_character_usage(
            db,
            char_usage,
            user_subscription,
        )
        await db.commit()
        return user_subscription, char_usage
    except Exception as err:
        await db.rollback()
        raise DatabaseError(f"Failed to commit subscription data: {err}")


async def cancel_plan(
    free_plan_subscription: UserSubscription,
) -> Optional[UserSubscription]:
    """
    Cancels the given free plan subscription.

    :param free_plan_subscription: The free plan subscription to cancel.
    :return: The canceled free plan subscription.
    """
    start_date = free_plan_subscription.start_date
    trial_end_date = start_date + timedelta(days=7)
    if datetime.utcnow().date() > trial_end_date:
        free_plan_subscription.status = SubscriptionStatus.CANCELED
        return free_plan_subscription
    return None


async def get_user_active_subscription(
    db: AsyncSession,
    user_id: str,
    subscription_status: str = "active",
) -> Optional[UserSubscription]:
    """
    Get user's active subscription or a free subscription.

    Marks a free plan as 'canceled' if exceeded 7 days without an active subscription.

    :param db: AsyncSession instance for database interaction.
    :param user_id: The ID of the user to fetch the subscription for.
    :param subscription_status: The status of the subscription to fetch.
                                Defaults to "active".
    :raises HTTPException: If database error occurs.
    :return: The user's subscription if found; None otherwise.
    """
    try:
        # Attempt to fetch an active subscription
        query = select(UserSubscription).filter(
            UserSubscription.user_id == user_id,
            UserSubscription.status == subscription_status,
        )
        active_subscription = (await db.execute(query)).scalar_one_or_none()

        # If an active subscription is found, return it
        if active_subscription:
            return active_subscription

        # If no active subscription, check for a free plan
        free_plan_query = select(UserSubscription).filter(
            UserSubscription.user_id == user_id,
            or_(
                UserSubscription.status == SubscriptionStatus.FREE,
                UserSubscription.status == SubscriptionStatus.CANCELED,
            ),
            UserSubscription.plan_name == FreePlanDetails.plan_name,
        )
        free_plan_subscription = (
            await db.execute(free_plan_query)
        ).scalar_one_or_none()

        if free_plan_subscription:
            # Implement cancel_plan() if it needs to be canceled
            # After 7 days!
            return free_plan_subscription

        return None

    except SQLAlchemyError as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={str(err)},
        )


async def create_or_update_user_subscription(
    db: AsyncSession,
    user_subscription: UserSubscription,
) -> UserSubscription:
    """
    Create or update a user subscription in the database.

    :param db: The database session.
    :type db: AsyncSession
    :param user_subscription: The user subscription to create or update.
    :type user_subscription: UserSubscription
    :return: The created or updated user subscription.
    :rtype: UserSubscription
    :raises ValueError: If an invalid user subscription is provided.
    """
    existing_subscription = await get_user_active_subscription(
        db,
        str(user_subscription.user_id),
        SubscriptionStatus.ACTIVE,
    )

    if not (user_subscription and user_subscription.status):
        raise ValueError("Invalid user subscription provided.")

    if existing_subscription:
        return await handle_existing_subscription(
            db,
            user_subscription,
            existing_subscription,
        )

    return await handle_new_subscription(db, user_subscription)


async def handle_new_subscription(
    db: AsyncSession,
    user_subscription: UserSubscription,
) -> UserSubscription:
    """
    Handle a new subscription for a user.

    :param db: The database session.
    :type db: AsyncSession
    :param user_subscription: The user subscription to handle.
    :type user_subscription: UserSubscription
    :return: The updated user subscription.
    :rtype: UserSubscription
    :raises ValueError: If the user subscription has an invalid status.
    """
    if user_subscription.status == SubscriptionStatus.FREE:
        free_plan_data = get_free_plan_data(user_id=user_subscription.user_id)
        db.add(free_plan_data)
        return free_plan_data
    elif user_subscription.status == SubscriptionStatus.ACTIVE:
        db.add(user_subscription)
        return user_subscription
    raise ValueError("Invalid status for new subscription.")


async def handle_existing_subscription(
    db: AsyncSession,
    user_subscription: UserSubscription,
    existing_subscription: UserSubscription,
) -> UserSubscription:
    """
    Handle an existing user subscription.

    :param db: AsyncSession object representing the database session.
    :param user_subscription: UserSubscription object representing the new
                              subscription.
    :param existing_subscription: UserSubscription object representing the existing
                              subscription.
    :return: UserSubscription object representing the updated subscription.
    """
    if user_subscription.status == SubscriptionStatus.ACTIVE:
        if user_subscription.id == existing_subscription.id:
            return await update_subscription(
                existing_subscription,
                **get_model_dict(user_subscription),
            )
        db.add(user_subscription)
        return user_subscription

    free_plan_data = get_free_plan_data(user_id=user_subscription.user_id)
    existing_subscription.status = user_subscription.status
    if user_subscription.status == SubscriptionStatus.ACTIVE:
        existing_subscription.end_date = user_subscription.end_date
    else:
        existing_subscription.end_date = free_plan_data.end_date

    free_subscription = await get_user_active_subscription(
        db,
        str(user_subscription.user_id),
        SubscriptionStatus.FREE,
    )
    if free_subscription:
        return free_subscription

    db.add(free_plan_data)
    return free_plan_data


async def update_subscription(
    subscription: UserSubscription,
    **kwargs,
) -> UserSubscription:
    """
    Update a user subscription with the given key-value pairs.

    :param subscription: The user subscription to update.
    :type subscription: UserSubscription
    :param kwargs: The key-value pairs to update the subscription with.
    :type kwargs: dict
    :return: The updated user subscription.
    :rtype: UserSubscription
    """
    for key, value in kwargs.items():
        setattr(subscription, key, value)
    return subscription


async def get_user_subscription_by_stripe_id(
    db: AsyncSession,
    stripe_subscription_id: str,
) -> UserSubscription:
    """
    Retrieve a user subscription from the database by its Stripe subscription ID.

    :param db: The async database session.
    :type db: AsyncSession
    :param stripe_subscription_id: The Stripe subscription ID.
    :type stripe_subscription_id: str
    :return: The user subscription object.
    :rtype: UserSubscription
    :raises SubscriptionInactiveError: If no subscription data is found.
    :raises DatabaseError: If there was an error retrieving the subscription
                           from the database.
    """
    try:
        query = await db.execute(
            select(UserSubscription).where(
                UserSubscription.id == stripe_subscription_id,
            ),
        )
        result = query.scalars().first()
        if not result:
            raise SubscriptionInactiveError("No subscription data found")
    except SQLAlchemyError as err:
        raise DatabaseError(f"Failed to get subscription: {err}")

    return result
