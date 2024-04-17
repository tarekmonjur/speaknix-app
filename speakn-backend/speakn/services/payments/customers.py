import stripe

from speakn.services.payments.exception_utils import handle_stripe_exception
from speakn.services.payments.models import CustomerModel
from speakn.services.payments.static import Operation


class StripeCustomerHandler:
    """
    Utility class for managing customer data in Stripe.

    Example usage:

    # Create a new customer in Stripe
    new_customer = StripeCustomerHandler.create_customer(customer_model)

    # Retrieve an existing customer by Stripe ID
    retrieved_customer = StripeCustomerHandler.retrieve_customer(stripe_customer_id)

    # Update customer information in Stripe
    updated_customer = StripeCustomerHandler.update_customer(customer_model)

    # Delete a customer from Stripe
    deleted_customer = StripeCustomerHandler.delete_customer(stripe_customer_id)

    Note: Proper Stripe API configuration is required before using this class.

    :seealso: Stripe API documentation for more details on customer management.
    """

    @staticmethod
    def create_customer(customer: CustomerModel) -> stripe.Customer:  # type:ignore
        """
        Create a new customer in Stripe.

        :param customer: Customer data encapsulated in a CustomerModel instance.
        :return: The Stripe Customer object.
        """
        try:
            return stripe.Customer.create(
                email=customer.email,
                name=customer.name,
                metadata=customer.metadata,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)

    @staticmethod
    def retrieve_customer(stripe_customer_id: str) -> stripe.Customer:  # type:ignore
        """
        Retrieve a customer from Stripe.

        :param stripe_customer_id: The customer's Stripe ID.
        :return: The Stripe Customer object.
        """
        try:
            return stripe.Customer.retrieve(stripe_customer_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def update_customer(customer: stripe.Customer) -> stripe.Customer:  # type:ignore
        """
        Update a customer's information in Stripe.

        :param customer: Updated customer data encapsulated in a CustomerModel instance.
        :return: The updated Stripe Customer object.
        """
        try:
            return stripe.Customer.modify(
                customer.id,
                email=customer.email,
                name=customer.name,
                address=customer.address,
                description=customer.description,
                phone=customer.phone,
                metadata=customer.metadata,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)

    @staticmethod
    def delete_customer(stripe_customer_id: str) -> stripe.Customer:  # type:ignore
        """
        Delete a customer from Stripe.

        :param stripe_customer_id: The customer's Stripe ID.
        :return: The Stripe DeletedCustomer object.
        """
        try:
            return stripe.Customer.delete(stripe_customer_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.DELETION)
