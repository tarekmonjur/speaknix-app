from fastapi import HTTPException, status


class UnauthorisedRoute(HTTPException):
    """Raised when a user does not have authorisation to access this route."""

    def __init__(self, message: str = "User does not have access to this route."):
        self.message = message
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=self.message)


class SubscriptionInactiveError(Exception):
    """Raised when a user does not have an active subscription."""

    def __init__(self, message: str = "User does not have an active subscription."):
        self.detail = message
        super().__init__(self.detail)


class CharacterUsageExceededError(Exception):
    """Raised when a user has exceeded their monthly character usage limit."""

    def __init__(
        self,
        message: str = "User has exceeded their monthly character limit.",
    ):
        self.message = message
        super().__init__(self.message)


class CharacterUsageNotFoundError(HTTPException):
    """Exception raised when a user has no associated character usage records."""

    def __init__(
        self,
        detail: str = "User has no associated character usage records.",
    ):
        self.detail = detail
        super().__init__(status_code=status.HTTP_400_BAD_REQUEST, detail=self.detail)


class VoiceUsageExceededError(Exception):
    """Raised when a user has exceeded their maximum cloned voice limit."""

    def __init__(
        self,
        message: str = "User has exceeded their maximum cloned voice limit.",
    ):
        self.message = message
        super().__init__(self.message)
