from typing import Any, Dict, Optional

from pydantic import BaseModel


class FirebaseUser(BaseModel):
    """
    Represents a user in Firebase authentication.

    :param email: The user's email address.
    :type email: str
    :param uid: The user's unique ID.
    :type uid: str
    :param name: The user's name.
    :type name: str
    :param provider: The authentication provider used by the user.
    :type provider: str
    :param profile_pic_url: The URL of the user's profile picture.
    :type profile_pic_url: str, optional
    """

    email: str
    uid: str
    name: str
    provider: str
    profile_pic_url: Optional[str] = None


class UserCreate(BaseModel):
    """
    Represents the schema for creating a new user.

    :param email: The email of the user.
    :type email: str
    :param password: The password of the user.
    :type password: str
    :param name: The name of the user.
    :type name: str
    :param verification_code: The verification code of the
                              user (optional).
    :type verification_code: str, optional
    """

    email: str
    password: str
    name: str
    verification_code: Optional[str] = None


class UserCreateProvider(BaseModel):
    """
    Represents a user created through a provider.

    :param id: The user's ID.
    :type id: str
    :param email: The user's email address.
    :type email: str
    :param name: The user's name (optional).
    :type name: str, optional
    :param provider: The provider used to create the user.
    :type provider: str
    :param access_token: The access token for the provider.
    :type access_token: str
    """

    id: str
    email: str
    name: Optional[str] = None
    provider: str
    access_token: str


class PasswordResetRequest(BaseModel):
    """
    Represents a request to reset a user's password.

    :param email: The email address of the user.
    :type email: str
    """

    email: str


class ResetPasswordAcceptRequest(BaseModel):
    """
    Represents the request schema for accepting a password reset.

    :param code: The reset code.
    :type code: str
    :param password: The new password.
    :type password: str
    """

    code: str
    password: str


class VerifyResetCodeRequest(BaseModel):
    """
    Represents a request to verify a password reset code.

    :param email: The email address associated with the account.
    :type email: str
    :param code: The password reset code.
    :type code: str
    """

    email: str
    code: str


class UserOut(BaseModel):
    """
    Represents the response schema for user authentication.

    :param user: A dictionary containing user information.
    :type user: dict
    :param token: A dictionary containing authentication token information.
    :type token: dict
    """

    user: Dict[str, Any]
    token: Dict[str, Any]

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    """
    Represents the request schema for user login.

    :param email: The email of the user.
    :type email: str
    :param password: The password of the user.
    :type password: str
    :param provider: The provider of the user. Defaults to "speaknix.com".
    :type provider: str
    """

    email: str
    password: str
    provider: str = "speaknix.com"


class LoginRequestProvider(BaseModel):
    """
    Represents a request to login using a third-party provider.

    :param email: The user's email address.
    :type email: str
    :param provider: The name of the provider. Defaults to "speaknix.com".
    :type provider: str
    :param access_token: The access token provided by the provider.
    :type access_token: str
    """

    email: str
    provider: str = "speaknix.com"
    access_token: str


class Token(BaseModel):
    """
    Represents a token object that contains an access token and its type.

    :param access_token: The access token string.
    :type access_token: str
    :param token_type: The type of the access token.
    :type token_type: str
    """

    access_token: str
    token_type: str


class TokenData(BaseModel):
    """
    This class represents token data.

    Attributes:
        username: The username of the user.
    """

    username: str
