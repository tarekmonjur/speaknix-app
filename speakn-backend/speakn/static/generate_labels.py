from typing import Dict, List

from sqlalchemy.ext.asyncio import AsyncSession

flag_url_prefix = "https://flagsapi.com/"

descriptions = [
    "Calm",
    "Warm",
    "Deep",
    "Cheerful",
    "Authoritative",
    "Soothing",
    "Energetic",
    "Mature",
    "Sincere",
    "Neutral",
]

use_cases = [
    "Narration",
    "Video Games",
    "Meditation",
    "Educational",
    "Advertising",
    "News Reporting",
    "Customer Service",
    "Animation",
    "Interactive",
    "Audiobook",
]

# Define your label categories
label_categories = {
    "Description": descriptions,
    "Use Case": use_cases,
    "Accent": [
        {"country": "American", "country_code": "us"},
        {"country": "British", "country_code": "gb"},
        {"country": "Australian", "country_code": "au"},
        {"country": "Indian", "country_code": "in"},
        {"country": "Canadian", "country_code": "ca"},
        {"country": "French", "country_code": "fr"},
        {"country": "German", "country_code": "de"},
        {"country": "Japanese", "country_code": "jp"},
        {"country": "Chinese", "country_code": "cn"},
        {"country": "Korean", "country_code": "kr"},
    ],
    "Age Range": ["Child", "Teenager", "Young Adult", "Adult", "Senior"],
    "Gender": ["Male", "Female", "Non-Binary"],
}


def get_label_info(label, category):
    """
    Generate label information dictionary.

    :param label: The label data.
    :param category: The category of the label.
    :return: A dictionary with label information.
    """
    label_info = {
        "name": label["country"] if isinstance(label, dict) else label,
        "description": "",
        "category": category,
    }

    if category == "Accent" and isinstance(label, dict):
        country_code_upper = label["country_code"].upper()
        label_info["url"] = f"{flag_url_prefix}{country_code_upper}/shiny/64.png"

    return label_info


def generate_labels_data() -> List[Dict[str, str]]:
    """
    Generate a list of dictionaries containing label information.

    :return: A list of dictionaries.
    """
    return [
        get_label_info(label, category)
        for category, labels in label_categories.items()
        for label in labels  # type: ignore
    ]


async def populate_labels(db: AsyncSession) -> List[Dict[str, str]]:
    """
    Populates labels in the database.

    :param db: AsyncSession object representing the database session.
    :type db: AsyncSession
    :return: A list of dictionaries representing the generated labels data.
    :rtype: List[Dict[str, str]]
    """
    return generate_labels_data()
