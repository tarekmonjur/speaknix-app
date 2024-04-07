from typing import Any, Dict, List

from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

users_db: List[Dict[str, Any]] = []
refresh_tokens_db: List[Dict[str, Any]] = []


def get_refresh_token(email: str) -> str:
    """
    Get a refresh token for a user.

    :param email: The email address of the user.
    :type email: str
    :return: The refresh token, or an empty string.
    :rtype: str
    """
    refresh_tokens = [token[email] for token in refresh_tokens_db if email in token]
    return refresh_tokens[0] if refresh_tokens else ""


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password.

    :param plain_password: The plain text password.
    :type plain_password: str
    :param hashed_password: The hashed password.
    :type hashed_password: str
    :return: True if the passwords match, False otherwise.
    :rtype: bool
    """
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """
    Get the hash of a password.

    :param password: The plain text password.
    :type password: str
    :return: The hash of the password.
    :rtype: str
    """
    return pwd_context.hash(password)


def get_user(email: str) -> Dict[str, Any]:
    """
    Get a user from the database.

    :param email: The email address of the user.
    :type email: str
    :return: The user, or an empty dictionary if the user does not exist.
    :rtype: Dict[str, Any]
    """
    for user in users_db:
        if user["email"] == email:
            return user
    return {"email": None}
