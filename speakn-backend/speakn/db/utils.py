import re
from typing import Any, Dict

from fastapi import HTTPException, status
from sqlalchemy import inspect, text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.orm.attributes import instance_state
from sqlalchemy.orm.relationships import RelationshipProperty

from speakn.db.models.user_subscription import UserSubscription
from speakn.settings import settings


def validate_email(email: str) -> bool:
    """
    Validates an email.

    :param email: Email string.
    :return: True if the email is valid, False otherwise.
    """
    email_regex = r"^\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b$"
    return re.match(email_regex, email) is not None


async def create_database() -> None:
    """Create a database."""
    db_url = make_url(str(settings.db_url.with_path("/postgres")))
    engine = create_async_engine(db_url, isolation_level="AUTOCOMMIT")

    async with engine.connect() as conn:
        database_existance = await conn.execute(
            text(
                f"SELECT 1 FROM pg_database WHERE datname='{settings.db_base}'",  # noqa: E501, S608
            ),
        )
        database_exists = database_existance.scalar() == 1

    if database_exists:
        await drop_database()

    async with engine.connect() as conn:  # noqa: WPS440
        await conn.execute(
            text(
                f'CREATE DATABASE "{settings.db_base}" ENCODING "utf8" TEMPLATE template1',  # noqa: E501
            ),
        )


async def drop_database() -> None:
    """Drop current database."""
    db_url = make_url(str(settings.db_url.with_path("/postgres")))
    engine = create_async_engine(db_url, isolation_level="AUTOCOMMIT")
    async with engine.connect() as conn:
        disc_users = (
            "SELECT pg_terminate_backend(pg_stat_activity.pid) "  # noqa: S608
            "FROM pg_stat_activity "
            f"WHERE pg_stat_activity.datname = '{settings.db_base}' "
            "AND pid <> pg_backend_pid();"
        )
        await conn.execute(text(disc_users))
        await conn.execute(text(f'DROP DATABASE "{settings.db_base}"'))


def process_relationship(obj, name, relation):
    """
    Process a relationship and return its value as a dictionary.

    :param obj: The SQLAlchemy model instance.
    :type obj: Any
    :param name: The name of the relationship.
    :type name: str
    :param relation: The relationship object.
    :type relation: sqlalchemy.orm.RelationshipProperty
    :return: The value of the relationship as a dictionary.
    :rtype: dict
    """
    attr_state = instance_state(obj).dict.get(name)
    if attr_state:
        related_obj = getattr(obj, name)
        if related_obj is not None:
            if relation.uselist:
                return [object_as_dict(item) for item in related_obj]
            return object_as_dict(related_obj)


def process_relationships(obj: Any, mapper: Any) -> Dict[str, Any]:
    """
    Process the relationships of an object using the given mapper.

    :param obj: The object whose relationships are being processed.
    :type obj: Any
    :param mapper: The mapper containing the relationships to be processed.
    :type mapper: Any
    :return: A dictionary containing the processed relationships.
    :rtype: Dict[str, Any]
    """
    return {
        relationship_name: process_relationship(
            obj,
            relationship_name,
            relationship,
        )
        for relationship_name, relationship in mapper.relationships.items()
        if isinstance(relationship, RelationshipProperty)
    }


def update_data(
    obj: Any,
    data: Dict[str, Any],
    mapper: Any,
) -> Dict[str, Any]:  # noqa: WPS221
    """
    Update the data dictionary with the attributes of the given object.

    :param obj: The object to extract the attributes from.
    :type obj: Any
    :param data: The dictionary to update with the extracted attributes.
    :type data: Dict[str, Any]
    :param mapper: The mapper to use to extract the attributes.
    :type mapper: Any
    :return: The updated data dictionary.
    :rtype: Dict[str, Any]
    """
    exclude_keys = {"_User__password"}

    for column_attr in mapper.column_attrs:
        if column_attr.key not in exclude_keys:
            data[column_attr.key] = getattr(obj, column_attr.key)

    return data


def object_as_dict(
    obj: Any,
) -> Dict[str, Any]:
    """
    Convert a SQLAlchemy model instance to a dictionary.

    :param obj: The SQLAlchemy model instance to convert.
    :type obj: Any
    :return: A dictionary representation of the SQLAlchemy model instance.
    :rtype: Dict[str, Any]
    :raises HTTPException: If the conversion fails.
    """
    data = {}  # type: Dict[str, Any]
    try:
        mapper = inspect(obj).mapper

        data = update_data(obj, data, mapper)
        relationship_data = process_relationships(obj, mapper)
        data.update(
            {
                key: value
                for key, value in relationship_data.items()
                if value is not None
            },
        )

    except AttributeError as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to convert object to dict due to missing attribute: {err}",
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to convert object to dict: {err}",
        )

    return data


def get_model_dict(model_instance: UserSubscription) -> Dict[str, Any]:
    """
    Returns a dictionary representation of the given model instance.

    :param model_instance: The model instance to convert to a dictionary.
    :type model_instance: UserSubscription
    :return: A dictionary representation of the given model instance.
    :rtype: Dict[str, Any]
    """
    model_dict = {}
    for column in inspect(model_instance).mapper.column_attrs:
        if column.key != "created_at":
            model_dict[column.key] = getattr(model_instance, column.key)
    return model_dict
