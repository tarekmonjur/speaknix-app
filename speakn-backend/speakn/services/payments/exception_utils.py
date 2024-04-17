from fastapi import status
from stripe.error import (
    AuthenticationError,
    InvalidRequestError,
    PermissionError,
    StripeError,
)

from speakn.services.payments.static import OPERATION_EXCEPTION_MAP, Operation


def handle_stripe_exception(
    exception: StripeError,
    operation: Operation,
) -> None:
    """
    Handle and raise specific exceptions based on the Stripe operation.

    :param exception: The Stripe exception instance.
    :param operation: The operation that was being performed when
                      the exception occurred.
    :raises ValueError: If the provided operation doesn't map to a valid exception.
    :raises exception_class: A dynamically determined exception based on the
                             operation provided.
    """
    error_to_status = {
        InvalidRequestError: status.HTTP_400_BAD_REQUEST,
        AuthenticationError: status.HTTP_401_UNAUTHORIZED,
        PermissionError: status.HTTP_403_FORBIDDEN,
    }

    operation_str = operation.value
    http_status_code = error_to_status.get(
        type(exception),
        status.HTTP_500_INTERNAL_SERVER_ERROR,
    )

    exception_class = OPERATION_EXCEPTION_MAP.get(operation_str)
    if not exception_class:
        raise ValueError(f"Invalid operation: {operation_str}")

    raise exception_class(
        status_code=http_status_code,
        error=str(exception),
        error_type=f"{exception_class.__name__}Error",
    )
