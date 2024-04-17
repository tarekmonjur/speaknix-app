import re

from pydantic import BaseModel, EmailStr, validator


class PasswordModel(BaseModel):
    """
    Pydantic model for validating passwords.

    :param password: The password to be validated.
    """

    password: str

    @validator("password")
    def validate_password(cls, password: str) -> str:  # noqa: N805
        """
        Validate the provided password according to certain rules.

        :param password: The password string to be validated.
        :return: The validated password.
        """
        cls.check_length(password)
        cls.check_uppercase(password)
        cls.check_lowercase(password)
        cls.check_digit(password)
        cls.check_special(password)

        return password

    @classmethod
    def check_length(cls, password: str) -> None:
        """
        Check if the password length is at least 8 characters long.

        :param password: The password string to be validated.
        :raises ValueError: If the password is less than 8 characters long.
        """
        if len(password) < 8:
            raise ValueError("Password should be at least 8 characters long.")

    @classmethod
    def check_uppercase(cls, password: str) -> None:
        """
        Check if the password contains at least one uppercase letter.

        :param password: The password string to be validated.
        :raises ValueError: If the password doesn't contain at least one
                            uppercase letter.
        """
        if not re.search("[A-Z]", password):
            raise ValueError("Password should contain at least one uppercase letter.")

    @classmethod
    def check_lowercase(cls, password: str) -> None:
        """
        Check if the password contains at least one lowercase letter.

        :param password: The password string to be validated.
        :raises ValueError: If the password doesn't contain at least one
                            lowercase letter.
        """
        if not re.search("[a-z]", password):
            raise ValueError("Password should contain at least one lowercase letter.")

    @classmethod
    def check_digit(cls, password: str) -> None:
        """
        Check if the password contains at least one digit.

        :param password: The password string to be validated.
        :raises ValueError: If the password doesn't contain at least one digit.
        """
        if not re.search("[0-9]", password):
            raise ValueError("Password should contain at least one digit.")

    @classmethod
    def check_special(cls, password: str) -> None:
        """
        Check if the password contains at least one special character [@$!%*#?&].

        :param password: The password string to be validated.
        :raises ValueError: If the password doesn't contain at least one
                            special character.
        """
        if not re.search("[@$!%*#?&]", password):
            raise ValueError(
                "Password should contain at least one special character [@$!%*#?&].",
            )


class EmailModel(BaseModel):
    """
    Pydantic model for validating email addresses.

    :param email: The email address to be validated.
    """

    email: EmailStr
