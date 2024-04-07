from typing import Optional

from pydantic import BaseModel


class Prompt(BaseModel):
    """
    Represents a prompt.

    This class is a Pydantic BaseModel that defines the structure of a prompt.

    :param prompt: The prompt.
    :type prompt: str
    :param max_tokens: The maximum number of tokens to generate.
    :type max_tokens: Optional[int]
    """

    prompt: str
    max_tokens: Optional[int] = 60
