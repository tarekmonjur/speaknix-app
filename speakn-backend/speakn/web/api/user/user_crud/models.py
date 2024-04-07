from typing import Optional

from pydantic import BaseModel, Field


class User(BaseModel):
    """
    Represents a user data request.

    :param email: The email address of the user.
    :type email: Optional[str]
    :param id: The ID of the user.
    :type id: Optional[str]
    """

    email: Optional[str] = Field(None, description="The email of the user")
    id: Optional[str] = Field(None, description="The id of the user")


class UserRoles(BaseModel):
    """
    Represents the role of a user.

    :param role: The role of the user.
    :type role: str
    """

    role: str = Field("user", description="The role of the user")


def get_user_query(
    user_id: Optional[str] = None,
    email: Optional[str] = None,
) -> User:
    """
    Create a User object based on the provided user ID or email.

    :param user_id: The ID of the user.
    :type user_id: Optional[str]
    :param email: The email address of the user.
    :type email: Optional[str]
    :return: User object.
    :rtype: User
    """
    return User(id=user_id, email=email)


class UserData(BaseModel):
    """
    Represents a user's data structure.

    :param name: The name of the user.
    :type name: Optional[str]
    :param profile_pic_url: The profile picture URL of the user.
    :type profile_pic_url: Optional[str]
    """

    name: Optional[str] = None
    profile_pic_url: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


class UpdateUser(BaseModel):
    """
    Represents a user data update request.

    :param email: The email address of the user.
    :type email: Optional[str]
    :param id: The ID of the user.
    :type id: Optional[str]
    """

    email: Optional[str] = Field(None, description="The email of the user")
    id: Optional[str] = Field(None, description="The id of the user")


def update_user_query(
    user_id: Optional[str] = None,
    email: Optional[str] = None,
) -> UpdateUser:
    """
    Create an UpdateUser object based on the provided ID or email.

    :param user_id: The id of the user.
    :type user_id: Optional[str]
    :param email: The email address of the user.
    :type email: Optional[str]
    :return: UpdateUser object.
    :rtype: UpdateUser
    """
    return UpdateUser(id=user_id, email=email)
