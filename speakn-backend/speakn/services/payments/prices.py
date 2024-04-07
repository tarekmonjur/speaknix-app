from typing import Any, Optional

import stripe

from speakn.services.payments.exception_utils import handle_stripe_exception
from speakn.services.payments.static import Operation


class StripePriceHandler:
    """
    A utility class for handling Stripe prices, including CRUD, and listing.

    Example usage:

    # Create a new price for a product
    new_price = PriceHandler.create_price(product_id, unit_amount, currency)

    # Retrieve an existing price by its ID
    retrieved_price = PriceHandler.retrieve_price(price_id)

    # Update an existing price with new attributes
    updated_price = PriceHandler.update_price(price_id, name="New Price Name")

    # List prices with an optional limit
    prices_list = PriceHandler.list_prices(limit=10)

    Note: This class assumes that the Stripe API has been properly
          configured before usage.

    :seealso: Stripe API documentation for more details on price management.
    """

    @staticmethod
    def create_price(  # type:ignore
        product_id: str,
        unit_amount: int,
        currency: str,
    ) -> stripe.Price:
        """
        Creates a new price.

        :param product_id: The ID of the associated product.
        :param unit_amount: The price amount in the smallest currency
                            unit (e.g., cents).
        :param currency: The currency for the price (e.g., "usd").
        :return: The created price object.
        """
        try:
            return stripe.Price.create(
                product=product_id,
                unit_amount=unit_amount,
                currency=currency,
                recurring={"interval": "month"},
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)

    @staticmethod
    def retrieve_price(price_id: str) -> stripe.Price:  # type:ignore
        """
        Retrieves a price by its ID.

        :param price_id: The ID of the price to retrieve.
        :return: The retrieved price object.
        """
        try:
            return stripe.Price.retrieve(price_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def update_price(price_id: str, **kwargs: Any) -> stripe.Price:  # type:ignore
        """
        Updates the specified price with the given arguments.

        :param price_id: The ID of the price to update.
        :param kwargs: Keyword arguments for updating the price.
        :return: The updated price object.
        """
        try:
            return stripe.Price.modify(price_id, **kwargs)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)

    @staticmethod
    def list_prices(limit: Optional[int] = 10) -> stripe.ListObject:  # type:ignore
        """
        Lists all prices with an optional limit on the number of prices returned.

        :param limit: The maximum number of prices to retrieve.
        :return: A list of price objects.
        """
        try:
            return stripe.Price.list(limit=limit)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)
