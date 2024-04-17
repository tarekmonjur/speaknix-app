from datetime import datetime
from typing import Optional, Tuple

from fastapi import HTTPException, status
from sqlalchemy import and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.utils.subscription_constants import SubscriptionStatus


def is_new_cycle(
    existing_character_usage: CharacterUsage,
    user_subscription: UserSubscription,
) -> bool:
    """
    Check if a new cycle has started based on the user subscription.

    :param existing_character_usage: The existing character usage for the
                                     user subscription.
    :type existing_character_usage: CharacterUsage
    :param user_subscription: The user subscription to check for a new cycle.
    :type user_subscription: UserSubscription
    :return: True if a new cycle has started, False otherwise.
    :rtype: bool
    """
    return (
        existing_character_usage.end_date != user_subscription.end_date
        or existing_character_usage.start_date != user_subscription.start_date
    )


async def handle_subscription_status_changes(
    db: AsyncSession,
    existing_character_usage: CharacterUsage,
    user_subscription: UserSubscription,
) -> CharacterUsage:
    """
    Handle changes in user subscription status and update the character usage.

    :param db: AsyncSession object representing the database session.
    :param existing_character_usage: CharacterUsage object representing the
                                     existing character usage.
    :param user_subscription: UserSubscription object representing the user's
                              subscription.
    :return: CharacterUsage object representing the updated character usage.
    """
    if user_subscription.status == "active":
        if is_new_cycle(existing_character_usage, user_subscription):
            new_character_usage = CharacterUsage(
                user_id=user_subscription.user_id,
                subscription_id=user_subscription.id,
                start_date=user_subscription.start_date,
                end_date=user_subscription.end_date,
                characters_used=0,
                character_limit=user_subscription.character_limit,
            )
            db.add(new_character_usage)
            return new_character_usage

        latest_character_usage = await get_latest_character_usage(
            db,
            user_subscription.user_id,
        )

        if user_subscription.status == "free" and latest_character_usage is not None:
            existing_character_usage.characters_used = (
                latest_character_usage.characters_used
            )

        existing_character_usage.character_limit = user_subscription.character_limit
        existing_character_usage.start_date = user_subscription.start_date
        existing_character_usage.end_date = user_subscription.end_date
        return existing_character_usage

    existing_character_usage.end_date = datetime.utcnow()
    return existing_character_usage


async def get_latest_character_usage(
    db: AsyncSession,
    user_id: str,
) -> Optional[CharacterUsage]:
    """
    Retrieve the latest character usage record for a user.

    :param db: An instance of an asynchronous database session.
    :type db: AsyncSession
    :param user_id: The ID of the user.
    :type user_id: str
    :return: An instance of the `CharacterUsage` class.
    """
    stmt = (
        select(CharacterUsage)
        .where(CharacterUsage.user_id == user_id)
        .order_by(CharacterUsage.created_at.desc())
        .limit(1)
    )
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def fetch_or_create_character_usage(
    db: AsyncSession,
    user_subscription: UserSubscription,
) -> Tuple[CharacterUsage, bool]:
    """
    Fetches or creates a character usage for a given user subscription.

    :param db: The database session.
    :type db: AsyncSession
    :param user_subscription: The user subscription to fetch or create the character
                              usage for.
    :type user_subscription: UserSubscription
    :return: A tuple containing the character usage and a boolean indicating whether
             it was created or not.
    :rtype: Tuple[CharacterUsage, bool]
    """
    existing_character_usage = await get_character_usage_for_current_subscription(
        db=db,
        user_subscription=user_subscription,
    )
    if existing_character_usage:
        return existing_character_usage, False

    new_character_usage = CharacterUsage(
        user_id=user_subscription.user_id,
        subscription_id=user_subscription.id,
        start_date=user_subscription.start_date,
        end_date=user_subscription.end_date,
        characters_used=0,
        character_limit=user_subscription.character_limit,
    )
    db.add(new_character_usage)
    return new_character_usage, True


async def create_or_update_character_usage(
    db: AsyncSession,
    character_usage: CharacterUsage,
    user_subscription: UserSubscription,
) -> CharacterUsage:
    """
    Creates or updates a character usage record in the database.

    :param db: The async database session.
    :type db: AsyncSession
    :param character_usage: The character usage record to create or update.
    :type character_usage: CharacterUsage
    :param user_subscription: The user's subscription information.
    :type user_subscription: UserSubscription
    :return: The created or updated character usage record.
    :rtype: CharacterUsage
    """
    existing_character_usage, is_new = await fetch_or_create_character_usage(
        db,
        user_subscription,
    )
    if is_new:
        return existing_character_usage
    return await handle_subscription_status_changes(
        db,
        existing_character_usage,
        user_subscription,
    )


async def get_character_usage_for_current_subscription(
    db: AsyncSession,
    user_subscription: UserSubscription,
) -> Optional[CharacterUsage]:
    """
    Retrieve the character usage for the current user subscription.

    :param db: AsyncSession object.
    :param user_subscription: UserSubscription object.
    :return: Optional[CharacterUsage] object.
    """
    if user_subscription.status == SubscriptionStatus.FREE:
        return (
            (
                await db.execute(
                    select(CharacterUsage).where(
                        CharacterUsage.user_id == user_subscription.user_id,
                        CharacterUsage.subscription_id == user_subscription.id,
                    ),
                )
            )
            .scalars()
            .first()
        )
    character_usage = await db.execute(
        select(CharacterUsage).where(
            and_(
                CharacterUsage.user_id == user_subscription.user_id,
                CharacterUsage.subscription_id == user_subscription.id,
                CharacterUsage.start_date == user_subscription.start_date,
                CharacterUsage.end_date == user_subscription.end_date,
            ),
        ),
    )
    return character_usage.scalars().first()


async def manage_character_consumption(
    db: AsyncSession,
    new_characters: int,
    user_subscription: UserSubscription,
) -> None:
    """
    Manage the character consumption for a user's subscription.

    :param db: The database session.
    :type db: AsyncSession
    :param new_characters: The number of new characters to be added.
    :type new_characters: int
    :param user_subscription: The user's subscription.
    :type user_subscription: UserSubscription
    :raises HTTPException: If no character usage record is found for the user's
                           subscription.
    :raises HTTPException: If the user's characters are exhausted for the current plan.
    :raises HTTPException: If the free plan is exhausted and the user needs to
                           upgrade to a subscription plan.
    """
    existing_character_usage = await get_character_usage_for_current_subscription(
        db,
        user_subscription,
    )

    if not existing_character_usage:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No character usage record found for the user's subscription.",
        )

    usage_limit_exceeded = (
        existing_character_usage.characters_used + new_characters
        > existing_character_usage.character_limit
    )

    if usage_limit_exceeded:
        detail_message = (
            "User's characters are exhausted for the current plan."
            if user_subscription.status == "active"
            else "Free plan is exhausted. Please upgrade to a subscription plan."
        )
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=detail_message,
        )

    existing_character_usage.characters_used += new_characters
    await db.commit()
