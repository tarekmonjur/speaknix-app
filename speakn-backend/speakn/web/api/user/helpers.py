from typing import Optional


def validate_params(user_id: Optional[str], email: Optional[str]) -> bool:
    """
    Validate provided parameters.

    :param user_id: Unique user ID.
    :type user_id: Optional[str]
    :param email: User email address.
    :type email: Optional[str]
    :return: True if the parameters are valid, False otherwise.
    :rtype: bool
    """
    return not user_id and not email
