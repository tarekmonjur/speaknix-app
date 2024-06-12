from datetime import date, datetime
from typing import Dict, Optional, Tuple

import stripe

from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.exception_utils import handle_stripe_exception
from speakn.services.payments.static import Operation


class StripeSubscriptionHandler:
    """
    A class that handles Stripe subscription related operations.

    This class provides methods to create, retrieve, update, cancel, resume,
    and delete Stripe subscriptions. It also provides methods to list and
    search for subscriptions.

    :param stripe_user_id: The ID of the Stripe user.
    :type stripe_user_id: str
    :param price_id: The ID of the Stripe price.
    :type price_id: str
    :param stripe_subscription_id: The ID of the Stripe subscription.
    :type stripe_subscription_id: str
    :param customer_id: The ID of the Stripe customer.
    :type customer_id: str
    :param limit: The maximum number of subscriptions to retrieve.
    :type limit: Optional[int]
    :param query: The search query for subscriptions.
    :type query: str
    """

    @classmethod
    async def process_and_update_subscription(
        cls,
        user_id: str,
        subscription: stripe.Subscription,
    ) -> Tuple[UserSubscription, CharacterUsage]:
        """
        Process and update a user's subscription based Stripe subscription object.

        :param user_id: The ID of the user associated with the subscription.
        :type user_id: str
        :param subscription: The Stripe subscription object to process and update.
        :type subscription: stripe.Subscription
        :return: A tuple containing the updated UserSubscription and
                 CharacterUsage objects.
        :rtype: Tuple[UserSubscription, CharacterUsage]
        """
        cls._validate_subscription_object(subscription)

        product = cls._retrieve_product_from_subscription(
            subscription,
        )
        metadata = cls._extract_product_metadata(product)

        dates = cls._extract_subscription_dates(
            subscription,
        )

        user_subscription = UserSubscription(
            user_id=user_id,
            id=subscription["id"],
            stripe_product_id=product.id,
            start_date=dates["start_date"],
            end_date=dates["end_date"],
            status=subscription["status"],
            plan_name=product["name"],
            voice_limit=metadata["voice_limit"],
            character_limit=metadata["character_limit"],
            models_allowed=metadata["models_allowed"],
        )

        character_usage = CharacterUsage(
            user_id=user_id,
            start_date=dates["start_date"],
            end_date=dates["end_date"],
            characters_used=0,
            character_limit=metadata["character_limit"],
            subscription_id=subscription["id"],
        )

        return user_subscription, character_usage

    @staticmethod
    def create_subscription(  # type:ignore
        stripe_user_id: str,
        price_id: str,
    ) -> stripe.Subscription:
        """
        Creates a new Stripe subscription.

        :param stripe_user_id: The ID of the Stripe user.
        :type stripe_user_id: str
        :param price_id: The ID of the Stripe price.
        :type price_id: str
        :return: The created Stripe subscription object.
        :rtype: stripe.Subscription
        """
        try:
            return stripe.Subscription.create(
                customer=stripe_user_id,
                items=[
                    {"price": price_id},
                ],
            )
        except stripe.error.StripeError as err:  # type:ignore
            handle_stripe_exception(err, Operation.CREATION)  # type:ignore

    @staticmethod
    def cancel_subscription(  # type:ignore
        stripe_subscription_id: str,
    ) -> stripe.Subscription:
        """
        Cancels a Stripe subscription.

        :param stripe_subscription_id: The ID of the Stripe subscription.
        :type stripe_subscription_id: str
        :return: The cancelled Stripe subscription object.
        :rtype: stripe.Subscription
        """
        try:
            return stripe.Subscription.modify(
                stripe_subscription_id,
                cancel_at_period_end=True,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def retrieve_subscription(  # type:ignore
        stripe_subscription_id: str,
    ) -> stripe.Subscription:
        """
        Retrieves a Stripe subscription.

        :param stripe_subscription_id: The ID of the Stripe subscription.
        :type stripe_subscription_id: str
        :return: The retrieved Stripe subscription object.
        :rtype: stripe.Subscription
        """
        try:
            return stripe.Subscription.retrieve(stripe_subscription_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def update_subscription(  # type:ignore
        subscription_id: str,
        new_price_id: str,
    ) -> stripe.Subscription:
        """
        Updates a Stripe subscription.

        :param subscription_id: The ID of the Stripe subscription.
        :type subscription_id: str
        :param new_price_id: The ID of the new Stripe price.
        :type new_price_id: str
        :return: The updated Stripe subscription object.
        :rtype: stripe.Subscription
        """
        try:
            subscription = stripe.Subscription.retrieve(subscription_id)
            subscription_item_id = subscription["items"]["data"][0]["id"]

            return stripe.Subscription.modify(
                subscription_id,
                items=[
                    {
                        "id": subscription_item_id,
                        "price": new_price_id,
                    },
                ],
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)

    @staticmethod
    def resume_subscription(  # type:ignore
        stripe_subscription_id: str,
    ) -> stripe.Subscription:
        """
        Resumes a cancelled Stripe subscription.

        :param stripe_subscription_id: The ID of the Stripe subscription.
        :type stripe_subscription_id: str
        :return: The resumed Stripe subscription object.
        :rtype: stripe.Subscription
        """
        try:
            return stripe.Subscription.modify(
                stripe_subscription_id,
                cancel_at_period_end=False,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)

    @staticmethod
    def delete_subscription(  # type:ignore
        stripe_subscription_id: str,
    ) -> stripe.Subscription:
        """
        Deletes a Stripe subscription.

        :param stripe_subscription_id: The ID of the Stripe subscription.
        :type stripe_subscription_id: str
        :return: The deleted Stripe subscription object.
        :rtype: stripe.Subscription
        """
        try:
            return stripe.Subscription.delete(stripe_subscription_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.DELETION)

    @staticmethod
    def list_subscriptions(  # type:ignore
        customer_id: str,
        limit: Optional[int] = 10,
    ) -> stripe.ListObject:
        """
        Lists Stripe subscriptions.

        :param customer_id: The ID of the Stripe customer.
        :type customer_id: str
        :param limit: The maximum number of subscriptions to retrieve.
        :type limit: Optional[int]
        :return: A list of Stripe subscription objects.
        :rtype: stripe.ListObject
        """
        try:
            return stripe.Subscription.list(limit=limit, customer=customer_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def get_subscription(  # type:ignore
        subscription_id: str,
    ) -> stripe.ListObject:
        """
        Lists Stripe subscriptions.

        :param customer_id: The ID of the Stripe customer.
        :type customer_id: str
        :param limit: The maximum number of subscriptions to retrieve.
        :type limit: Optional[int]
        :return: A list of Stripe subscription objects.
        :rtype: stripe.ListObject
        """
        try:
            return stripe.Subscription.retrieve(subscription_id, expand=["latest_invoice.payment_intent"])
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def search_subscriptions(  # type:ignore
        query: str,
    ) -> stripe.SearchResultObject[stripe.Subscription]:
        """
        Searches for Stripe subscriptions.

        :param query: The search query for subscriptions.
        :type query: str
        :return: A search result object containing a list of Stripe
                 subscription objects.
        :rtype: stripe.SearchResultObject[stripe.Subscription]
        """
        try:
            return stripe.Subscription.search(query=query)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def _validate_subscription_object(subscription: stripe.Subscription):
        """
        Validates if the provided object is a subscription.

        :param subscription: The object to validate.
        :type subscription: stripe.Subscription
        :raises ValueError: If the object is not a subscription.
        """
        if subscription["object"] != "subscription":
            raise ValueError("Provided object is not a subscription.")

    @staticmethod
    def _retrieve_product_from_subscription(
        subscription: stripe.Subscription,
    ) -> stripe.Product:
        """
        Retrieve the product associated with a given subscription.

        :param subscription: The subscription object to retrieve the product from.
        :type subscription: stripe.Subscription
        :return: The product associated with the subscription.
        :rtype: stripe.Product
        """
        subscription_items = subscription["items"]["data"]
        subscription_plan = subscription_items[0]["plan"]
        product_id = subscription_plan["product"]
        return stripe.Product.retrieve(product_id)

    @staticmethod
    def _extract_product_metadata(product: stripe.Product) -> Dict[str, int]:
        """
        Extracts metadata from a Stripe product object.

        :param product: The Stripe product object to extract metadata from.
        :type product: stripe.Product
        :return: A tuple containing the extracted metadata:
                 voice_limit (int), character_limit (int), and
                 models_allowed (str).
        :rtype: Tuple[int, int, str]
        """
        voice_limit = int(product.metadata.get("voice_limit", 0))
        character_limit = int(product.metadata.get("character_limit", 0))
        models_allowed = product.metadata.get("models_allowed", "")
        return {
            "voice_limit": voice_limit,
            "character_limit": character_limit,
            "models_allowed": models_allowed,
        }

    @staticmethod
    def _extract_subscription_dates(
        subscription: stripe.Subscription,
    ) -> Dict[str, Optional[date]]:  # type:ignore
        """
        Extracts the start and end dates of a given Stripe subscription.

        :param subscription: The Stripe subscription object.
        :type subscription: stripe.Subscription
        :return: A tuple containing the start and end dates of the subscription.
        :rtype: Dict[str, datetime.date()]
        """
        start_date = (
            datetime.utcfromtimestamp(subscription["current_period_start"]).date()
            if subscription["current_period_start"]
            else None
        )
        end_date = (
            datetime.utcfromtimestamp(subscription["current_period_end"]).date()
            if subscription["current_period_end"]
            else None
        )
        return {
            "start_date": start_date,
            "end_date": end_date,
        }
