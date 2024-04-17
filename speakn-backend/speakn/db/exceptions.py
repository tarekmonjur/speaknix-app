from typing import Union

from fastapi import HTTPException, status
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError, SQLAlchemyError


async def handle_integrity_error(error: IntegrityError) -> None:
    """
    Handle IntegrityError in database operations.

    :param error: The error to handle.
    :raises DatabaseError: If the error is not handled.
    """
    error_message = str(error)
    if 'unique constraint "users_pkey"' in error_message:
        error_message = "User already exists"
    else:
        error_message = f"Failed to create user: {error_message}"
    raise DatabaseError(error_message)


async def handle_sqlalchemy_error(error: SQLAlchemyError) -> None:
    """
    Handle SQLAlchemyError in database operations.

    :param error: The error to handle.
    :raises DatabaseError: If the error is not handled.
    """
    error_message = str(error)
    error_message = f"Failed to create user: {error_message}"
    raise DatabaseError(error_message)


async def handle_validation_error(error: ValidationError) -> None:
    """
    Handle ValidationError in database operations.

    :param error: The error to handle.
    :raises HTTPException: If the error is not handled.
    """
    detail = error.errors()[0]["msg"].capitalize()
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=detail,
    )


async def handle_errors(
    error: Union[IntegrityError, SQLAlchemyError, ValidationError],
) -> None:
    """
    Handle errors in database operations.

    :param error: The error to handle.
    :type error: Union[IntegrityError, SQLAlchemyError, ValidationError]
    :raises HTTPException: If the error is not an instance of IntegrityError,
                           SQLAlchemyError, or ValidationError.
    """
    if isinstance(error, IntegrityError):
        await handle_integrity_error(error)
    elif isinstance(error, SQLAlchemyError):
        await handle_sqlalchemy_error(error)
    elif isinstance(error, ValidationError):
        await handle_validation_error(error)
    else:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        )


class UserNotFoundError(HTTPException):
    """Exception raised when a user is not found."""

    def __init__(self, detail: str = "User not found"):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=detail,
        )


class TokenExpiredError(HTTPException):
    """Exception raised when a token is expired."""

    def __init__(self, detail: str = "Token expired"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
        )


class UserAlreadyExists(HTTPException):
    """Exception raised when creating a user that already exists."""

    def __init__(self, detail: str = "User already exists"):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=detail,
        )


class DatabaseError(HTTPException):
    """General database error exception."""

    def __init__(self, detail: str):
        super().__init__(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=detail,
        )
