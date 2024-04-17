from typing import Optional

import stripe

from speakn.services.payments.exception_utils import handle_stripe_exception
from speakn.services.payments.models import ProductModel
from speakn.services.payments.static import Operation


class StripeProductHandler:
    """
    Utility class for managing products in Stripe.

    This class provides methods to create, retrieve, update, list,
    and delete products using the Stripe API. It simplifies common
    product-related operations and handles Stripe exceptions gracefully.

    Example usage:

    # Create a new product
    new_product = StripeProductHandler.create_product(product_data)

    # Retrieve an existing product by its ID
    retrieved_product = StripeProductHandler.retrieve_product(product_id)

    Note: Proper Stripe API configuration is required before using this class.

    :seealso: Stripe API documentation for more details on product management.
    """

    @staticmethod
    def create_product(  # type:ignore
        product: ProductModel,
    ) -> stripe.Product:
        """
        Create a new product object.

        :param product: Product data encapsulated in a ProductModel instance.
        :return: The Stripe Product object.
        """
        try:
            return stripe.Product.create(
                id=product.id,
                name=product.name,
                active=product.active,
                description=product.description,
                metadata=product.metadata,
                **(product.default_price_data or {}),
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.CREATION)

    @staticmethod
    def retrieve_product(product_id: str) -> stripe.Product:  # type:ignore
        """
        Retrieve the details of an existing product.

        :param product_id: The unique product ID.
        :return: The Stripe Product object.
        """
        try:
            return stripe.Product.retrieve(id=product_id, expand=["default_price"])
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def update_product(  # type:ignore
        product: stripe.Product,
    ) -> stripe.Product:
        """
        Update the specific product.

        :param product: Updated product data encapsulated in a ProductModel instance.
        :return: The updated Stripe Product object.
        """
        try:
            return stripe.Product.modify(
                product.id,
                active=product.active,
                description=product.description,
                metadata=product.metadata,
                name=product.name,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.UPDATE)

    @staticmethod
    def list_all_products(  # type:ignore
        active: Optional[bool] = None,
    ) -> stripe.ListObject:
        """
        Returns a list of your products.

        :param active: Only return products that are active or inactive.
        :return: A list of Stripe Product objects.
        """
        try:
            return stripe.Product.list(active=active, expand=["data.default_price"])
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)

    @staticmethod
    def delete_product(product_id: str) -> stripe.Product:  # type:ignore
        """
        Delete a product.

        :param product_id: The unique product ID.
        :return: The Stripe DeletedProduct object.
        """
        try:
            return stripe.Product.delete(product_id)
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.DELETION)

    @staticmethod
    def search_products(  # type:ignore
        query: str,
        limit: Optional[int] = 10,
        page: Optional[str] = None,
    ) -> stripe.SearchResultObject[stripe.Product]:
        """
        Search for products.

        :param query: The search query string.
        :param limit: A limit on the number of objects to be returned.
        :param page: A cursor for pagination across multiple pages of results.
        :return: A list of Stripe Product objects.
        """
        try:
            return stripe.Product.search(
                query=f'name~"{query}"',
                limit=limit,
                page=page,
            )
        except stripe.error.StripeError as err:
            handle_stripe_exception(err, Operation.RETRIEVAL)
