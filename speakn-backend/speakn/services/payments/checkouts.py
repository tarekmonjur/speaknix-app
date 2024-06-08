from typing import Optional

import stripe

from speakn.services.payments.exception_utils import handle_stripe_exception
from speakn.services.payments.products import StripeProductHandler
from speakn.services.payments.static import Operation


class StripeCheckoutHandler:
    """
    A class for handling Stripe checkouts.

    This class provides methods for creating and managing
    stripe checkouts.
    """

    @staticmethod
    def create_checkout_session(  # type:ignore
        product_id: str,
        customer_id: str,
        success_url: str,
        cancel_url: str,
    ) -> stripe.checkout.Session:
        """
        Creates a checkout session for a subscription purchase.

        :param product_id: The ID of the product object.
        :param customer_id: The ID of the customer.
        :param success_url: Redirect url after successful payment.
        :param cancel_url: Redirect url after failed payment.
        :return: The created checkout session object.
        """
        try:
            product = StripeProductHandler.retrieve_product(product_id=product_id)
            return stripe.checkout.Session.create(
                customer=customer_id,
                payment_method_types=["card"],
                line_items=[{"price": product["default_price"]["id"], "quantity": 1}],
                mode="subscription",
                success_url=success_url,
                cancel_url=cancel_url,
                metadata={"product_id": product_id},
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)

    @staticmethod
    def create_checkout_session(  # type:ignore
        product_id: str,
        customer_id: str,
        success_url: str,
        cancel_url: str,
    ) -> stripe.checkout.Session:
        """
        Creates a checkout session for a subscription purchase.

        :param product_id: The ID of the product object.
        :param customer_id: The ID of the customer.
        :param success_url: Redirect url after successful payment.
        :param cancel_url: Redirect url after failed payment.
        :return: The created checkout session object.
        """
        try:
            product = StripeProductHandler.retrieve_product(product_id=product_id)
            return stripe.Subscription.create(
                customer=customer_id,
                items=[{"price": product["default_price"]["id"], "quantity": 1}],
                payment_behavior='default_incomplete',
                payment_settings={'save_default_payment_method': 'on_subscription'},
                expand=['latest_invoice.payment_intent'],
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)

    @staticmethod
    def create_customer_portal_session(  # type:ignore
        customer_id: str,
        return_url: str,
    ) -> stripe.billing_portal.Session:
        """
        Create a customer portal session for the given customer ID and return URL.

        :param customer_id: The ID of the customer for whom the portal session
                            is being created.
        :type customer_id: str
        :param return_url: The URL to which the customer will be redirected after they
                           are done managing their billing portal session.
        :type return_url: str
        :return: The created billing portal session.
        :rtype: stripe.billing_portal.Session
        """
        try:
            return stripe.billing_portal.Session.create(
                customer=customer_id,
                return_url=return_url,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)

    @staticmethod
    def expire_session(session_id: str) -> stripe.checkout.Session:  # type:ignore
        """
        Expires a specified checkout session.

        :param session_id: The ID of the checkout session.
        :return: The expired checkout session object.
        """
        try:
            return stripe.checkout.Session.expire(session_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)

    @staticmethod
    def retrieve_session(session_id: str) -> stripe.checkout.Session:  # type:ignore
        """
        Retrieves a specified checkout session.

        :param session_id: The ID of the checkout session.
        :return: The retrieved checkout session object.
        """
        try:
            return stripe.checkout.Session.retrieve(session_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def list_sessions(limit: Optional[int] = 10) -> stripe.ListObject:  # type:ignore
        """
        Lists all checkout sessions with pagination.

        :param limit: The maximum number of sessions to retrieve.
        :return: A list of checkout session objects.
        """
        try:
            return stripe.checkout.Session.list(limit=limit)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def list_session_line_items(  # type:ignore
        session_id: str,
        limit: Optional[int] = 5,
    ) -> stripe.ListObject:
        """
        Lists all the line items for a specified checkout session.

        :param session_id: The ID of the checkout session.
        :param limit: The maximum number of line items to retrieve.
        :return: A list of line item objects.
        """
        try:
            return stripe.checkout.Session.list(
                session_id,
                limit=limit,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)
