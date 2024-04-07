import uuid
from typing import Any, Dict, List, TypeAlias

from passlib.context import CryptContext
from sqlalchemy import String, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column

from speakn.db.base import Base
from speakn.static.generate_labels import generate_labels_data

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
ID_LENGTH = 36

LabelDict: TypeAlias = Dict[str, Any]
LabelCategoryDict: TypeAlias = Dict[str, List[LabelDict]]  # noqa: WPS400


class Labels(Base):
    """
    SQLAlchemy model for the Labels table.

    :param id: The unique identifier for the label.
    :type id: str
    :param name: The name of the label.
    :type name: str
    :param description: The description of the label.
    :type description: str
    :param category: The category of the label.
    :type category: str
    :param url: The URL associated with the label.
    :type url: str
    """

    __tablename__ = "labels"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    name: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=True)
    category: Mapped[str] = mapped_column(String, nullable=False)
    url: Mapped[str] = mapped_column(String, nullable=True)

    @staticmethod
    async def populate_labels_data(db: AsyncSession, labels_data: List[Dict[str, Any]]):
        """
        Populates the Labels table with the given data.

        :param db: AsyncSession object representing the database session.
        :param labels_data: List of dictionaries containing label information.
        """
        for label_info in labels_data:
            label_name = label_info["name"]

            existing_label = await db.execute(
                select(Labels).filter(Labels.name == label_name),
            )
            first_label = existing_label.first()
            if not first_label:
                label = Labels(**label_info)
                db.add(label)

    @staticmethod
    async def get_labels(db: AsyncSession) -> List[Dict[str, Any]]:
        """
        Retrieve the list of labels from the database.

        :param db: The database session.
        :type db: AsyncSession
        :return: A list of dictionaries containing the label data.
        :rtype: List[Dict[str, Any]]
        """
        results = await fetch_labels(db)

        if not results:
            labels_data = generate_labels_data()
            await Labels.populate_labels_data(db=db, labels_data=labels_data)
            results = await fetch_labels(db)

        label_categories = categorize_labels(results)
        return format_label_data(label_categories)


async def fetch_labels(db: AsyncSession) -> List[Labels]:
    """
    Fetches all labels from the database.

    :param db: The database session.
    :type db: AsyncSession
    :return: A list of all labels.
    :rtype: List[Labels]
    """
    query = select(Labels)
    result = await db.execute(query)
    return result.scalars().all()  # type: ignore


def categorize_labels(labels: List[Labels]) -> LabelCategoryDict:
    """
    Categorizes a list of Labels objects into a dictionary of categories.

    :param labels: A list of Labels objects.
    :type labels: List[Labels]
    :return: A dictionary of categories, where each category is a
            key and its value is a list of dictionaries containing
            the label name and its flag link.
    :rtype: LabelCategoryDict
    """
    categories = {}  # type: ignore
    for label in labels:
        categories.setdefault(label.category, []).append(
            {
                "label": label.name,
                "flagLink": label.url,
            },
        )
    return categories


def format_label_data(
    label_categories: LabelCategoryDict,
) -> List[Dict[str, Any]]:
    """
    Formats label data into a list of dictionaries.

    :param label_categories: A dictionary containing label categories and
                             their corresponding labels.
    :type label_categories: LabelCategoryDict
    :return: A list of dictionaries containing formatted label data.
    :rtype: List[Dict[str, Any]]
    """
    return [
        {"label": category, "values": values}
        for category, values in label_categories.items()
    ]
