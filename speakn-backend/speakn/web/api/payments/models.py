from pydantic import BaseModel

from speakn.settings import settings

DEFAULT_SUCCESS_URL = f"https://www.{settings.domain}/subscription"
DEFAULT_CANCEL_URL = f"https://www.{settings.domain}/subscription"


class CheckoutData(BaseModel):
    """
    Data model for checkout requests.

    Attributes:
    - product_id: The ID of the product being checked out.
    - customer_id: The ID of the customer performing the checkout.
    - success_url: URL to redirect to after a successful payment.
    - cancel_url: URL to redirect to after a failed payment or cancellation.
    """

    is_resume: bool = False
    product_id: str
    success_url: str = DEFAULT_SUCCESS_URL
    cancel_url: str = DEFAULT_CANCEL_URL
