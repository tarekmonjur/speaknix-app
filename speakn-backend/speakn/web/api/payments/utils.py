from typing import Any, Dict, Optional

import stripe
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.crud.character_usage import get_character_usage_for_current_subscription
from speakn.db.crud.user_subscription import get_user_active_subscription
from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user import validate_user_and_product
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.subscriptions import StripeSubscriptionHandler
from speakn.services.payments.utils.subscription_constants import SubscriptionStatus
from speakn.web.api.exceptions import (
    CharacterUsageNotFoundError,
    SubscriptionInactiveError,
)
from speakn.web.api.payments.helpers import (
    construct_return_dict,
    get_active_subscription,
)


async def fetch_subscription_and_product(dependencies, product_id, product_validation):
    """
    Fetches the user's subscription, character usage, and product..

    :param dependencies: The dependencies object containing the database
                         connection and payload.
    :type dependencies: dict
    :param product_id: The ID of the product to fetch.
    :type product_id: str
    :param product_validation: The validation function to use for the product.
    :type product_validation: function
    :return: A tuple containing the user's subscription, character usage, and product.
    :rtype: tuple
    """
    return await validate_user_and_product(
        db=dependencies.db,
        user_id=dependencies.payload["user"].id,
        customer_id=dependencies.payload["user"].stripe_customer_id,
        product_id=product_id,
        product_validation=product_validation,
    )


async def fetch_active_subscription(
    dependencies,
    product_id,
) -> Optional[Dict[str, Any]]:
    """
    Fetches the active subscription for a given product ID.

    :param dependencies: The dependencies object.
    :type dependencies: Any
    :param product_id: The ID of the product.
    :type product_id: str
    :return: A dictionary containing the active subscription.
    :rtype: Dict[str, Any]
    """
    active_subscriptions = StripeSubscriptionHandler.list_subscriptions(
        customer_id=dependencies.payload["user"].stripe_customer_id,
    )["data"]
    return get_active_subscription(active_subscriptions, product_id)


async def handle_character_usage(db: AsyncSession, user_id: str):
    """
    Handle character usage for a user's active subscription.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The ID of the user.
    :type user_id: str
    :raises SubscriptionInactiveError: If the user does not have an active subscription.
    :raises CharacterUsageNotFoundError: If the user does not have an
                                         active character usage record.
    :return: The character usage for the user's active subscription.
    :rtype: CharacterUsage
    """
    user_subscription = await get_user_active_subscription(
        db=db,
        user_id=user_id,
        subscription_status=SubscriptionStatus.ACTIVE,
    )

    if not user_subscription:
        raise SubscriptionInactiveError("User does not have an active subscription")

    character_usage = await get_character_usage_for_current_subscription(
        db=db,
        user_subscription=user_subscription,
    )

    if not character_usage:
        raise CharacterUsageNotFoundError(
            "User does not have an active character usage record",
        )

    return character_usage


def construct_response(
    product: stripe.Product,
    user_subscription: UserSubscription,
    subscription: Dict[str, Any],
    character_usage: CharacterUsage,
    voice_usage: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Constructs a response object with the given message and subscription data.

    :param voice_usage: A dictionary representing the voice usage data.
    :param product: A dictionary representing the product data.
    :param user_subscription: A dictionary representing the user subscription data.
    :param subscription: A dictionary representing the subscription data.
    :param character_usage: A dictionary representing the character usage data.
    :return: A JSON response object with the subscription data.
    """
    return construct_return_dict(
        product,
        user_subscription,
        subscription,
        character_usage,
        voice_usage,
    )
