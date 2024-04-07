class StripeError(Exception):
    """Base class for exceptions in this module."""

    def __init__(self, status_code: int, error: str, error_type: str):
        self.status_code = status_code
        self.error = error
        self.error_type = error_type


class StripeCreationError(StripeError):
    """Exception raised for errors in the creation of a resource in Stripe."""

    def __init__(self, status_code: int, error: str, error_type: str):
        self.status_code = status_code
        self.error = error
        self.error_type = error_type


class StripeRetrievalError(StripeError):
    """Exception raised for errors in the retrieval of a resource from Stripe."""

    def __init__(self, status_code: int, error: str, error_type: str):
        self.status_code = status_code
        self.error = error
        self.error_type = error_type


class StripeUpdateError(StripeError):
    """Exception raised for errors in the update of a resource in Stripe."""

    def __init__(self, status_code: int, error: str, error_type: str):
        self.status_code = status_code
        self.error = error
        self.error_type = error_type


class StripeDeletionError(StripeError):
    """Exception raised for errors in the deletion of a resource from Stripe."""

    def __init__(self, status_code: int, error: str, error_type: str):
        self.status_code = status_code
        self.error = error
        self.error_type = error_type
