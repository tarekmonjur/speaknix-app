from datetime import datetime
from typing import Any, Dict, List, Optional

import stripe
from fastapi import HTTPException, status

from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.checkouts import StripeCheckoutHandler


def get_active_subscription(
    active_subscriptions: List[Dict[str, Any]],
    product_id: Optional[str],
) -> Optional[Dict[str, Any]]:
    """
    Takes a list of active subscriptions and filters subscription with matching PID.

    :param active_subscriptions: A list of active subscriptions.
    :param product_id: The `product_id` parameter represents the ID of a
                       product, or None.
    :return: The subscription that matches the given product ID, or the
             first subscription.
    """
    if product_id:
        return next(
            (
                sub
                for sub in active_subscriptions
                if get_plan_product_id(sub) == product_id
            ),
            None,
        )

    return active_subscriptions[0] if active_subscriptions else None


def get_plan_product_id(subscription: Dict[str, Any]) -> Optional[str]:
    """
    Extracts and returns the product ID from a subscription.

    :param subscription: A dictionary representing a subscription.
    :return: The product ID if available, otherwise None.
    """
    items = subscription.get("items", {}).get("data", [{}])
    if items:
        plan = items[0].get("plan", {})
        return plan.get("product")
    return None


def construct_return_dict(
    product: stripe.Product,
    user_subscription: UserSubscription,
    updated_subscription: dict,
    char_usage: CharacterUsage,
    voice_usage: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Constructs a dictionary containing the subscription details.

    :param product: The Stripe product object.
    :param user_subscription: The user subscription object.
    :param updated_subscription: The updated subscription object.
    :param char_usage: The character usage object.
    :param voice_usage: A dictionary containing the voice usage data.
    :return: A dictionary containing the subscription details.
    """
    subscription_details = get_subscription_details(updated_subscription)
    product_details = get_product_details(product)
    character_usage_details = get_character_usage_details(
        char_usage,
        product_details["character_limit"],
    )

    return_data = {
        **subscription_details,
        **product_details,
        **character_usage_details,
        **voice_usage,
    }

    cancel_at = get_cancel_at_date(updated_subscription)
    if cancel_at:
        return_data["cancel_at"] = cancel_at

    return return_data


def get_subscription_details(updated_subscription: dict) -> Dict[str, Any]:
    """
    Get subscription details from updated subscription.

    :param updated_subscription: A dictionary containing updated
                                 subscription details.
    :type updated_subscription: dict
    :return: A dictionary containing subscription details.
    :rtype: dict
    """
    details = updated_subscription["items"]["data"][0]
    return {
        "subscription_status": updated_subscription["status"],
        "subscription_id": updated_subscription["id"],
        "currency": details["price"]["currency"],
        "unit_amount": details["price"]["unit_amount"],
        "next_character_reset": get_end_date(updated_subscription),
    }


def get_product_details(product: stripe.Product) -> Dict[str, Any]:
    """
    Get the details of a Stripe product.

    :param product: The Stripe product object.
    :type product: stripe.Product
    :return: A dictionary containing the product details.
    :rtype: dict
    """
    return {
        "plan_name": product.name,
        "voice_limit": int(product.metadata.get("voice_limit", 0)),
        "character_limit": int(product.metadata.get("character_limit", 0)),
        "models_allowed": [
            model.strip()
            for model in product.metadata.get("models_allowed", "").split(",")
        ],
        "stripe_product_id": product.id,
    }


def get_character_usage_details(
    char_usage: CharacterUsage,
    character_limit: int,
) -> Dict[str, Any]:
    """
    Returns a dictionary containing details about the character usage for a user.

    :param char_usage: An instance of CharacterUsage model.
    :type char_usage: CharacterUsage
    :param character_limit: The maximum number of characters allowed for the user.
    :type character_limit: int
    :return: A dictionary containing the following keys:
        - remaining_characters: The number of characters remaining for the user.
        - characters_used: The number of characters used by the user.
        - character_limit: The maximum number of characters allowed for the user.
    :rtype: dict
    """
    characters_used = char_usage.characters_used if char_usage else 0
    return {
        "remaining_characters": character_limit - characters_used,
        "characters_used": characters_used,
        "character_limit": character_limit,
    }


def get_cancel_at_date(updated_subscription: dict) -> Optional[str]:
    """
    Returns the cancellation date of a subscription.

    :param updated_subscription: A dictionary containing the updated subscription
                                 information.
    :type updated_subscription: dict
    :return: The cancellation date of the subscription in ISO format,
             or None if the subscription has no cancellation date.
    :rtype: Optional[str]
    """
    cancel_at = updated_subscription.get("cancel_at")
    return (
        datetime.fromtimestamp(cancel_at).date().isoformat()
        if cancel_at is not None
        else None
    )


def get_end_date(updated_subscription: dict) -> Optional[str]:
    """
    Returns the end date of the current subscription period in ISO format.

    :param updated_subscription: A dictionary containing the updated subscription
                                 information.
    :type updated_subscription: dict
    :return: The end date of the current subscription period in ISO format,
             or None if the end date is not available.
    :rtype: Optional[str]
    """
    end_date_unix = updated_subscription.get("current_period_end")
    return (
        datetime.utcfromtimestamp(end_date_unix).date().isoformat()
        if end_date_unix
        else None
    )


async def create_checkout_session_link(
    product_id: str,
    customer_id: str,
    success_url: str,
    cancel_url: str,
) -> Dict[str, Any]:
    """
    Create a Stripe checkout session and return the session link.

    :param product_id: The ID of the product for the checkout session.
    :param customer_id: The Stripe customer ID for whom the checkout is being created.
    :param success_url: URL to which the customer is redirected upon successful payment.
    :param cancel_url: URL to which the customer is redirected if the
                      checkout is cancelled.
    :return: A dictionary containing the session URL.
    :raises HTTPException: If an error occurs while creating the checkout session.
    """
    try:
        checkout_session = StripeCheckoutHandler.create_checkout_session(
            product_id=product_id,
            customer_id=customer_id,
            success_url=success_url,
            cancel_url=cancel_url,
        )
        return {"session_url": checkout_session.url}
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Failed to create checkout session: ",
                {str(err)},
            ),
        )

async def create_subscription_session_link(
    product_id: str,
    customer_id: str,
    success_url: str,
    cancel_url: str,
) -> Dict[str, Any]:
    """
    Create a Stripe checkout session and return the session link.

    :param product_id: The ID of the product for the checkout session.
    :param customer_id: The Stripe customer ID for whom the checkout is being created.
    :param success_url: URL to which the customer is redirected upon successful payment.
    :param cancel_url: URL to which the customer is redirected if the
                      checkout is cancelled.
    :return: A dictionary containing the session URL.
    :raises HTTPException: If an error occurs while creating the checkout session.
    """
    try:
        checkout_session = StripeCheckoutHandler.create_subscription_session(
            product_id=product_id,
            customer_id=customer_id,
            success_url=success_url,
            cancel_url=cancel_url,
        )
        return checkout_session
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Failed to create checkout session: ",
                {str(err)},
            ),
        )


async def create_customer_portal_session_link(
    customer_id: str,
    return_url: str,
) -> Dict[str, Any]:
    """
    Create a Stripe customer portal session and return the session link.

    :param customer_id: The Stripe customer ID for whom the portal
                        session is being created.
    :param return_url: URL to which the customer is redirected upon
                       leaving the portal.
    :return: A dictionary containing the portal session URL.
    :raises HTTPException: If an error occurs while creating the
                           portal session.
    """
    try:
        portal_session = StripeCheckoutHandler.create_customer_portal_session(
            customer_id=customer_id,
            return_url=return_url,
        )
        return {"session_url": portal_session.url}
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Failed to create customer portal session: ",
                {str(err)},
            ),
        )
