from typing import Any, Optional

import stripe
from redis.asyncio import Redis

from speakn.services.payments.webhook_handler import StripeWebhookHandler


async def handle_event(
    event_type: str,
    db: Any,
    redis: Redis,
    event: stripe.Event,
) -> Optional[None]:
    """
    Handle a Stripe webhook event.

    :param event_type: The type of the Stripe webhook event.
    :param db: The database connection.
    :param redis: The Redis connection.
    :param event: The Stripe webhook event data.
    """
    event_handlers = {
        "customer.subscription.updated": (
            StripeWebhookHandler.handle_customer_subscription_updated
        ),
        "customer.subscription.deleted": (
            StripeWebhookHandler.handle_customer_subscription_deleted
        ),
        "customer.subscription.paused": (
            StripeWebhookHandler.handle_customer_subscription_paused
        ),
        "customer.subscription.resumed": (
            StripeWebhookHandler.handle_customer_subscription_resumed
        ),
    }

    handler = event_handlers.get(event_type)
    if handler:
        await handler(db, redis, event)
