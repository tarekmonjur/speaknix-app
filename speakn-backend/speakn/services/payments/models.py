from typing import Any, Dict, Optional

from pydantic import BaseModel, Field


class ProductModel(BaseModel):
    """
    Represents a product in the system.

    This model defines the structure of a product, including its ID,
    name, active status, description, metadata, and default price data.

    :param str id: The unique identifier of the product (optional).
    :param str name: The name of the product (required).
    :param bool active: Indicates whether the product is active or not (optional).
    :param str description: A description of the product (optional).
    :param dict metadata: Additional metadata associated with the product (optional).
    :param dict default_price_data: Default price data for the product (optional).

    Example:
        An example of a product object with sample data is provided in the
        `schema_extra` attribute for reference.
    """

    id: Optional[str] = Field(None, alias="id")
    name: str = Field(..., alias="name")
    active: Optional[bool] = Field(default=True, alias="active")
    description: Optional[str] = Field(None, alias="description")
    metadata: Optional[Dict[str, Any]] = Field(None, alias="metadata")
    default_price_data: Optional[Dict[str, Any]] = Field(
        None,
        alias="default_price_data",
    )

    class Config:
        json_schema_extra = {
            "example": {
                "id": "prod_OoHcjKWpRxzWlN",
                "name": "Monthly Subscription",
                "active": True,
                "description": None,
                "metadata": {},
                "default_price_data": {
                    "currency": "usd",
                    "unit_amount_decimal": "2000",
                    "currency_options": {"eur": {"unit_amount": 1800}},
                    "recurring": {"interval": "month", "interval_count": 1},
                    "tax_behavior": "exclusive",
                    "unit_amount": 2000,
                },
            },
        }


class CustomerModel(BaseModel):
    """
    Represents a customer in the system.

    This model defines the structure of a customer, including its
    ID, email, name, address, description, phone, and metadata.

    :param str id: The unique identifier of the customer (optional).
    :param str email: The email address of the customer (required).
    :param str name: The name of the customer (optional).
    :param dict address: The address information of the customer (optional).
    :param str description: A description of the customer (optional).
    :param str phone: The phone number of the customer (optional).
    :param dict metadata: Additional metadata associated with the customer (optional).

    Example:
        An example of a customer object with sample data is provided in the
        `schema_extra` attribute for reference.
    """

    id: Optional[str] = None
    email: str = Field(..., alias="email")
    name: Optional[str] = Field(None, alias="name")
    metadata: Optional[Dict[str, Any]] = Field(None, alias="metadata")

    class Config:
        json_schema_extra = {
            "example": {
                "id": "cus_9s6XKzkNRiz8i3",
                "email": "test@test.com",
                "name": "Test User",
                "address": None,
                "description": "Test description",
                "phone": None,
                "metadata": {"order_id": "6735"},
            },
        }
