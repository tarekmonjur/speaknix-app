from datetime import datetime
from typing import Any, Dict, Optional

import stripe

from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.utils.subscription_constants import SubscriptionStatus
from speakn.web.api.exceptions import CharacterUsageExceededError


def check_character_usage(char_usage: CharacterUsage):
    """
    Check if the user has exceeded their monthly character limit.

    :param char_usage: An object representing the character usage of a user.
    :type char_usage: CharacterUsage
    :raises CharacterUsageExceededError: If the user has exceeded their
                                         monthly character limit.
    """
    characters_used = char_usage.characters_used
    character_limit = char_usage.character_limit
    remaining_chars = character_limit - characters_used

    if remaining_chars < 0:
        raise CharacterUsageExceededError(
            "User has exceeded their monthly character limit.",
        )


def calculate_next_reset_date(stripe_subscription, user_subscription):
    """
    Calculate the next reset date for a user's subscription.

    :param stripe_subscription: The user's subscription data from Stripe.
    :type stripe_subscription: dict
    :param user_subscription: The user's subscription data from the database.
    :type user_subscription: UserSubscription
    :return: The next reset date for the user's subscription.
    :rtype: datetime.date
    """
    if stripe_subscription and stripe_subscription.get("current_period_end"):
        return datetime.utcfromtimestamp(
            stripe_subscription["current_period_end"],
        ).date()

    return user_subscription.end_date


def split_and_strip(models_allowed_str):
    """
    Return a list of models.

    :param models_allowed_str: A string of comma-separated model names.
    :type models_allowed_str: str
    :return: A list of stripped model names.
    :rtype: list
    :raises ValueError: If the given string cannot be split and stripped.
    """
    try:
        if models_allowed_str:
            return [model.strip() for model in models_allowed_str.split(",")]
        return []
    except Exception as err:
        raise ValueError("Failed to split and strip the given string") from err


def get_currency(user_subscription, stripe_subscription):
    """
    Get the currency of a user subscription.

    :param user_subscription: The user subscription object.
    :type user_subscription: UserSubscription
    :param stripe_subscription: The stripe subscription object.
    :type stripe_subscription: dict
    :return: The currency of the subscription.
    :rtype: str or None
    """
    if user_subscription.status == SubscriptionStatus.FREE:
        return "USD"
    elif stripe_subscription:
        return stripe_subscription["plan"]["currency"]
    return None


def get_unit_amount(user_subscription, stripe_subscription):
    """
    Get the unit amount of a subscription.

    :param user_subscription: The user subscription object.
    :type user_subscription: UserSubscription
    :param stripe_subscription: The stripe subscription object.
    :type stripe_subscription: dict
    :return: The unit amount of the subscription.
    :rtype: int or None
    """
    if user_subscription.status == SubscriptionStatus.FREE:
        return 0
    elif stripe_subscription:
        return stripe_subscription["plan"]["amount"]
    return None


def get_cancel_at(stripe_subscription):
    """
    Get the cancel_at date from a Stripe subscription object.

    :param stripe_subscription: The Stripe subscription object.
    :type stripe_subscription: dict
    :return: The cancel_at date in ISO format or None if it doesn't exist.
    :rtype: str or None
    """
    if stripe_subscription and stripe_subscription.get("cancel_at"):
        return (
            datetime.utcfromtimestamp(stripe_subscription["cancel_at"])
            .date()
            .isoformat()
        )
    return None


def prepare_subscription_data(
    user_subscription: UserSubscription,
    char_usage: CharacterUsage,
    voice_usage: Dict[str, int],
    stripe_subscription: Optional[stripe.Subscription] = None,
) -> Dict[str, Any]:
    """
    Prepare subscription data to be returned to the user.

    :param user_subscription: UserSubscription object.
    :type user_subscription: UserSubscription
    :param char_usage: CharacterUsage object.
    :type char_usage: CharacterUsage
    :param voice_usage: Dictionary containing voice usage data.
    :type voice_usage: Dict[str, int]
    :param stripe_subscription: Stripe Subscription object.
    :type stripe_subscription: stripe.Subscription
    :return: Dictionary containing subscription data.
    :rtype: Dict[str, Any]
    """
    remaining_chars = user_subscription.character_limit - char_usage.characters_used

    return {
        "voices_used": voice_usage["voices_used"],
        "voices_remaining": voice_usage["voices_remaining"],
        "subscription_status": user_subscription.status,
        "remaining_characters": remaining_chars,
        "characters_used": char_usage.characters_used,
        "next_character_reset": calculate_next_reset_date(
            stripe_subscription,
            user_subscription,
        ),
        "character_limit": user_subscription.character_limit,
        "subscription_id": user_subscription.id,
        "plan_name": user_subscription.plan_name,
        "voice_limit": user_subscription.voice_limit,
        "models_allowed": split_and_strip(user_subscription.models_allowed),
        "stripe_product_id": user_subscription.stripe_product_id,
        "currency": get_currency(user_subscription, stripe_subscription),
        "unit_amount": get_unit_amount(user_subscription, stripe_subscription),
        "cancel_at": get_cancel_at(stripe_subscription),
    }
