import re
from typing import List, Optional


def clean_text(text: str, replace_with: Optional[str] = None) -> str:
    """
    Cleans and preprocesses the text.

    :param text: The original text to be cleaned.
    :type text: str
    :param replace_with: The string to replace unwanted characters with,
                         defaults to None.
    :type replace_with: str, optional
    :return: The cleaned text.
    :rtype: str
    """
    cleaned_text = text.strip()

    cleaned_text = cleaned_text.replace('"', "'")

    return re.sub(r"\s+", " ", cleaned_text)


def convert_string_to_list(text: str, split_by: str) -> List[str]:
    """
    Convert a string to a list by splitting it using a specified delimiter.

    :param text: The string to be converted to a list.
    :type text: str
    :param split_by: The delimiter to use for splitting the string.
    :type split_by: str
    :return: A list of strings resulting from splitting the input string.
    :rtype: List[str]
    """
    return [text.strip() for text in text.split(split_by)]
