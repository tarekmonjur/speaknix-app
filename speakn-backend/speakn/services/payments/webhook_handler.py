from collections import namedtuple
from datetime import datetime
from typing import Any, Dict, Optional

import stripe
from fastapi import HTTPException, status
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.exception_utils import handle_stripe_exception
from speakn.services.payments.static import Operation
from speakn.services.payments.utils.db_helpers import (
    update_subscription_and_character_usage,
)

SubscriptionDetails = namedtuple(
    "SubscriptionDetails",
    ["user_id", "session", "product"],
)


class StripeWebhookHandler:
    """
    Handle Stripe webhook events.

    This class provides methods for processing and handling various Stripe webhook
    events related to customer subscriptions.
    """

    @classmethod
    async def handle_customer_subscription_updated(
        cls,
        db: AsyncSession,
        redis: Redis,
        event: stripe.Event,
    ) -> None:
        """
        Handle a customer subscription updated event from Stripe.

        :param db: An AsyncSession instance representing a connection to the database.
        :param redis: A Redis instance representing a connection to the Redis server.
        :param event: A stripe.Event object representing the Stripe event.
        :raises HTTPException: If an unexpected error occurs during the
                                handling of the event.
        """
        try:
            details = await cls._extract_subscription_details(event)
            if details:
                await cls._prepare_and_update(db, details)
                await cls._delete_redis_data(redis=redis, user_id=details.user_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)
        except Exception as err:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )

    @classmethod
    async def handle_customer_subscription_deleted(
        cls,
        db: AsyncSession,
        redis: Redis,
        event: stripe.Event,
    ):
        """
        Handle customer subscription deleted event from Stripe.

        :param db: The database session.
        :type db: AsyncSession
        :param redis: The Redis client.
        :type redis: Redis
        :param event: The Stripe event.
        :type event: stripe.Event
        :raises HTTPException: If an error occurs while handling the event.
        """
        try:
            details = await cls._extract_subscription_details(event)
            if details:
                await cls._prepare_and_update(db, details)
                await cls._delete_redis_data(redis=redis, user_id=details.user_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)
        except Exception as err:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )

    @classmethod
    async def handle_customer_subscription_paused(
        cls,
        db: AsyncSession,
        redis: Redis,
        event: stripe.Event,
    ):
        """
        Handle customer subscription paused event from Stripe.

        :param db: The database session.
        :type db: AsyncSession
        :param redis: The Redis client.
        :type redis: Redis
        :param event: The Stripe event.
        :type event: stripe.Event
        :raises HTTPException: If an error occurs while processing the event.
        """
        try:
            details = await cls._extract_subscription_details(event)
            if details:
                await cls._prepare_and_update(db, details)
                await cls._delete_redis_data(redis=redis, user_id=details.user_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)
            # DAR401: Missing exception(s) in Raises section
            # This exception is raised when an error occurs while processing the event.
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )

    @classmethod
    async def handle_customer_subscription_resumed(
        cls,
        db: AsyncSession,
        redis: Redis,
        event: stripe.Event,
    ):
        """
        Handle a customer subscription resumed event from Stripe.

        This method updates the subscription status in the database.

        :param db: The async database session.
        :type db: AsyncSession
        :param redis: The Redis client.
        :type redis: Redis
        :param event: The Stripe event.
        :type event: stripe.Event
        :raises HTTPException: If an unexpected error occurs during the
                               handling of the event.
        """
        try:
            details = await cls._extract_subscription_details(event)
            if details:
                await cls._prepare_and_update(db, details)
                await cls._delete_redis_data(redis=redis, user_id=details.user_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)
        except Exception as err:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )

    @classmethod
    async def handle_checkout_session_completed(
        cls,
        db: AsyncSession,
        redis: Redis,
        event: stripe.Event,
    ):
        """
        Handle checkout session completed event from Stripe.

        :param db: AsyncSession: Async database session.
        :param redis: Redis: Redis instance.
        :param event: stripe.Event: Stripe event object.
        :raises HTTPException: If an unexpected error occurs.
        :raises ValueError: If an error occurs while extracting subscription details.
        """
        try:
            details = await cls._extract_subscription_details(event)
            if details:
                await cls._prepare_and_update(db, details)
                await cls._delete_redis_data(redis=redis, user_id=details.user_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)
        except ValueError as err:
            raise ValueError(str(err))
        except Exception as err:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=str(err),
            )

    @staticmethod
    def _get_session_from_event(event: stripe.Event) -> Optional[Dict]:
        """
        Get the session object from a Stripe event if the event is a subscription.

        :param event: The Stripe event.
        :type event: stripe.Event
        :return: The session object, or None if the event is not a subscription.
        :rtype: Optional[Dict]
        """
        session = event.get("data", {}).get("object", {})
        if session.get("object") != "subscription":
            return None
        return session

    @staticmethod
    def _get_user_id_from_session(session: Dict[str, Any]) -> Optional[str]:
        """
        Retrieve the user ID from the session metadata.

        :param session: The session metadata.
        :type session: dict
        :return: The user ID.
        :rtype: Optional[str]
        :raises ValueError: If Customer Id is not found in the metadata.
        :raises HTTPException: If there is an error retrieving the
                               customer from Stripe.
        """
        try:
            customer_id = session.get("customer")
            if not customer_id:
                raise ValueError("Customer ID not found in session metadata.")
            customer = stripe.Customer.retrieve(customer_id)
            return customer.metadata.get("user_id")
        except stripe.error.InvalidRequestError as err:
            error_message = str(err)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error retrieving customer: {error_message}",
            )

    @staticmethod
    def _get_product_from_session(session: Dict[str, Any]) -> Optional[stripe.Product]:
        """
        Retrieve the Stripe product associated with the given session.

        :param session: The Stripe session object.
        :type session: dict
        :return: The Stripe product associated with the session, or None if not found.
        :rtype: Optional[stripe.Product]
        """
        items_data = session.get("items", {}).get("data", [{}])
        first_item = items_data[0] if items_data else {}
        plan_data = first_item.get("plan", {})
        product_id = plan_data.get("product")
        if not product_id:
            return None
        return stripe.Product.retrieve(product_id)

    @classmethod
    async def _extract_subscription_details(
        cls,
        event: stripe.Event,
    ) -> Optional[SubscriptionDetails]:
        """
        Extracts subscription details from a Stripe event.

        :param event: The Stripe event.
        :type event: stripe.Event
        :raises ValueError: If user ID is not found in customer metadata.
        :return: The subscription details.
        :rtype: Optional[SubscriptionDetails]
        """
        session = cls._get_session_from_event(event)
        if not session:
            return None

        user_id = cls._get_user_id_from_session(session)
        if not user_id:
            raise ValueError("User ID not found in customer metadata.")

        product = cls._get_product_from_session(session)
        if not product:
            return None

        return SubscriptionDetails(user_id, session, product)

    @classmethod
    async def _prepare_and_update(cls, db: AsyncSession, details: SubscriptionDetails):
        """
        Prepare and update subscription details in the database.

        :param db: AsyncSession instance.
        :type db: AsyncSession

        :param details: SubscriptionDetails object.
        :type details: SubscriptionDetails
        """
        session = details.session
        product = details.product
        metadata = product.metadata

        await update_subscription_and_character_usage(
            db,
            UserSubscription(
                user_id=details.user_id,
                id=session["id"],
                stripe_product_id=product.id,
                start_date=datetime.utcfromtimestamp(
                    session.get("current_period_start"),
                ).date()
                if session.get("current_period_start")
                else None,
                end_date=datetime.utcfromtimestamp(
                    session.get("current_period_end"),
                ).date()
                if session.get("current_period_end")
                else None,
                status=session["status"],
                plan_name=product["name"],
                voice_limit=int(metadata.get("voice_limit", 0)),
                character_limit=int(metadata.get("character_limit", 0)),
                models_allowed=metadata.get("models_allowed", ""),
            ),
            CharacterUsage(
                user_id=details.user_id,
                start_date=datetime.utcfromtimestamp(
                    session.get("current_period_start"),
                ).date()
                if session.get("current_period_start")
                else None,
                end_date=datetime.utcfromtimestamp(
                    session.get("current_period_end"),
                ).date()
                if session.get("current_period_end")
                else None,
                characters_used=0,
                character_limit=int(metadata.get("character_limit", 0)),
                subscription_id=session["id"],
            ),
        )

    @classmethod
    async def _delete_redis_data(cls, redis: Redis, user_id: str):
        """
        Delete user data from Redis cache.

        :param redis: Redis instance.
        :type redis: Redis
        :param user_id: User ID.
        :type user_id: str
        """
        await redis.delete(f"models-{user_id}")
        await redis.delete(f"voices-{user_id}")
        await redis.delete(f"subscription-{user_id}")
