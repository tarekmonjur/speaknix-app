import asyncio
import json
from typing import Any, Dict, List, Optional, cast

from fastapi import HTTPException, status
from sqlalchemy import Select, and_, desc, func, or_
from sqlalchemy.exc import IntegrityError, NoResultFound
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from speakn.db.crud.user_subscription import get_user_active_subscription
from speakn.db.models.voices import Voice
from speakn.services.payments.utils.subscription_constants import SubscriptionStatus
from speakn.web.api.elevenlabs.voices.models import VoiceModel
from speakn.web.api.exceptions import VoiceUsageExceededError
from speakn.web.api.schemas import PaginationModel


def paginate_query(query: Select[Any], page: int, per_page: int) -> Select[Any]:
    """
    Paginate a given SQL query using provided page number and items per page.

    :param query: SQLAlchemy select query to be paginated.
    :type query: Select
    :param page: Page number.
    :type page: int
    :param per_page: Number of items per page.
    :type per_page: int
    :return: Paginated query.
    :rtype: Select
    """
    return query.offset((page - 1) * per_page).limit(per_page)


async def _construct_query(db: AsyncSession, user_id: str, is_user: bool) -> Select:
    """
    Constructs a SQLAlchemy Select object based on the given parameters.

    :param db: The AsyncSession object to use for the database connection.
    :param user_id: The ID of the user to retrieve voices for.
    :param is_user: Whether to retrieve only voices belonging to
                    the user or also common voices.
    :return: A SQLAlchemy Select object representing the query to execute.
    """
    query = select(Voice).filter(Voice.is_deleted.is_(False))

    if is_user:
        query = query.where(Voice.user_id == user_id)
    else:
        query = query.where(or_(Voice.user_id == user_id, Voice.is_common))

    return query.order_by(desc(Voice.created_at), Voice.preview_url.is_(None))


async def _get_paginated_voices(db: AsyncSession, query: Select) -> List[VoiceModel]:
    """
    Get a paginated list of voices from the database.

    :param db: AsyncSession object representing the database session.
    :type db: AsyncSession
    :param query: Select object representing the query to execute.
    :type query: Select
    :return: List of VoiceModel objects representing the paginated voices.
    :rtype: List[VoiceModel]
    """
    result = await db.execute(query)
    return [VoiceModel.from_base(voice) for voice in result.scalars().all()]


async def _count_total_items(db: AsyncSession, query: Select) -> Optional[int]:
    """
    Count the total number of items in the given query.

    :param db: AsyncSession object representing the database session.
    :param query: Select object representing the query to be executed.
    :return: Optional[int] representing the total number of items in the query.
    """
    subquery = query.subquery()
    count_selection = select(func.count()).select_from(subquery)
    return await db.scalar(count_selection)


async def get_voices_from_db(
    db: AsyncSession,
    user_id: str,
    page: int = 1,
    per_page: int = 10,
    is_user: bool = False,
) -> Dict[str, Any]:
    """
    Retrieve paginated voices from the database.

    :param db: AsyncSession instance.
    :param user_id: User ID to retrieve voices for.
    :param page: Page number to retrieve.
    :param per_page: Number of items per page.
    :param is_user: Whether to retrieve voices for a specific user.
    :return: Dictionary containing paginated voices and pagination information.
    :raises HTTPException: If an error occurs while retrieving the voices.
    """
    try:
        query = await _construct_query(db, user_id, is_user)
        paginated_query = paginate_query(query, page, per_page)
        voices, total_items = await asyncio.gather(
            _get_paginated_voices(db, paginated_query),
            _count_total_items(db, query),
        )

        return {
            "voices": voices,
            "pagination": PaginationModel(
                total_items=total_items,
                items_per_page=per_page,
                page=page,
            ),
        }
    except Exception as err:
        raise HTTPException(
            detail=str(err),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def add_voices_from_json(
    db: AsyncSession,
    user_id: str,
    voices: List[Dict[str, Any]],
) -> None:
    """
    Add voices to the database if they do not already exist for a given user.

    This function iterates through a list of Voice objects and checks if a Voice
    with the same voice_id already exists in the database for the user. If not,
    it creates a new Voice entry based on the attributes of the Voice object and
    adds it to the database. If an existing voice is found but has empty fields,
    the function updates the empty fields with the values from the Voice object.

    :param db: AsyncSession - Database session instance.
    :param user_id: str - The ID of the user the voices belong to.
    :param voices: List[Voice] - A list of Voice instances to be checked and added.
    :raises HTTPException: If an error occurs.
    """
    try:
        for voice in voices:
            stmt = select(Voice).where(Voice.voice_id == voice["voice_id"])
            result = await db.execute(stmt)
            existing_voice = result.scalar_one_or_none()
            if not existing_voice and voice["category"] == "premade":
                new_voice = Voice(
                    voice_id=voice["voice_id"],
                    name=voice["name"],
                    description=voice["description"],
                    labels=json.dumps(voice["labels"]),
                    is_common=True,
                    preview_url=voice["preview_url"],
                )
                db.add(new_voice)
            elif existing_voice:
                existing_voice.preview_url = voice["preview_url"]
    except Exception as err:
        await db.rollback()
        raise HTTPException(
            detail=str(err),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def create_voice_on_db(
    db: AsyncSession,
    voice: Voice,
) -> Voice:
    """
    Create a new voice in the database using db.query.

    :param db: AsyncSession - Database session instance.
    :param voice: Voice instance to be added.
    :return: The created Voice instance.
    :raises HTTPException: If voice is not found.
    :raises HTTPException: If an error occurs.
    """
    try:
        db.add(voice)
        await db.commit()
        return voice
    except IntegrityError:
        raise HTTPException(
            detail="Voice with the same voice_id already exists",
            status_code=status.HTTP_400_BAD_REQUEST,
        )
    except Exception as err:
        raise HTTPException(
            detail=str(err),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def update_voice_on_db(
    db: AsyncSession,
    voice_id: str,
    updated_voice: Voice,
    user_id: str,
) -> Optional[Voice]:
    """
    Update a specific voice in the database.

    :param db: AsyncSession - Database session instance.
    :param voice_id: str - ID of the voice to be updated.
    :param updated_voice: Voice instance with updated data.
    :param user_id: str - Id of the logged in user.
    :return: The updated Voice instance if found, else None.
    :raises HTTPException: If voice is not found.
    :raises HTTPException: If an error occurs.
    """
    voice = await get_voice_by_id(db=db, voice_id=voice_id, user_id=user_id)
    if not voice:
        raise_voice_not_found()

    try:
        await update_voice_data(db, voice, updated_voice, user_id)
        return voice
    except Exception as err:
        raise HTTPException(
            detail=str(err),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def get_voice_by_id(db: AsyncSession, voice_id: str, user_id: str) -> Voice:
    """
    Retrieve a Voice by its ID from the database.

    :param db: AsyncSession - Database session instance.
    :param voice_id: str - ID of the Voice to retrieve.
    :param user_id: str - ID of the user.
    :return: Voice - The retrieved Voice instance.
    """
    stmt = select(Voice).where(
        and_(
            Voice.voice_id == voice_id,
            or_(Voice.user_id == user_id, Voice.is_common),
            Voice.is_deleted.is_(False),
        ),
    )
    result = await db.execute(stmt)
    voice = result.scalar_one_or_none()

    if voice is None:
        raise_voice_not_found()

    return cast(Voice, voice)


async def update_voice_data(
    db: AsyncSession,
    voice: Voice,
    updated_voice: Voice,
    user_id: str,
) -> None:
    """
    Update voice data in the database using information from another voice instance.

    This function will overwrite certain fields of the original `voice` object
    using the data provided in the `updated_voice` object. After updating, it commits
    the changes to the database and refreshes the original `voice` object.

    :param db: The database session to use for updating.
    :type db: AsyncSession
    :param voice: The original voice object that needs to be updated.
    :type voice: Voice
    :param user_id: ID of the logged in user.
    :type user_id: str
    :param updated_voice: The voice object that provides the new data.
    :type updated_voice: Voice
    :raises: Any exceptions related to the database operations will propagate.
    """
    voice = await get_voice_by_id(db=db, voice_id=voice.voice_id.value, user_id=user_id)
    voice.name = updated_voice.name
    voice.labels = updated_voice.labels

    await db.commit()
    await db.refresh(voice)


def raise_voice_not_found() -> None:
    """
    Raise an HTTPException indicating that the voice was not found.

    :raises HTTPException: If the voice is not found.
    """
    raise HTTPException(
        detail="Voice not found",
        status_code=status.HTTP_404_NOT_FOUND,
    )


async def delete_voice_from_db(
    db: AsyncSession,
    user_id: str,
    voice_id: str,
) -> None:
    """
    Delete a voice from the database.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The ID of the user.
    :type user_id: str
    :param voice_id: The ID of the voice to be deleted.
    :type voice_id: str
    :raises HTTPException: If the voice is common and cannot be deleted.
    :raises HTTPException: If the voice is not found.
    :raises HTTPException: If there is an internal server error.
    """
    try:
        voice = await get_voice_by_id(db=db, voice_id=voice_id, user_id=user_id)
        if voice.is_common:
            raise HTTPException(
                detail="Cannot delete common voice",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        voice.is_deleted = True
        await db.commit()
    except NoResultFound:
        raise HTTPException(
            detail="Voice not found",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    except Exception as err:
        raise HTTPException(
            detail=str(err),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def get_voice_count(
    db: AsyncSession,
    user_id: str,
) -> Dict[str, int]:
    """
    Get the count of voices for a user.

    :param db: The database session.
    :param user_id: The ID of the user.
    :raises HTTPException: If the Voice usage limit exceeded.
    :return: A dictionary containing the count of voices.
    """
    try:
        voice_limit = (
            await get_user_active_subscription(
                db=db,
                user_id=user_id,
                subscription_status=SubscriptionStatus.ACTIVE,
            )
        ).voice_limit  # type: ignore
        voice_count = await get_user_voice_count(db, user_id)
        return calculate_voices_data(voice_limit, voice_count)
    except VoiceUsageExceededError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Voice usage limit exceeded",
        )


async def get_user_voice_count(db: AsyncSession, user_id: str) -> int:
    """
    Get the number of voices associated with a user.

    :param db: AsyncSession object representing the database session
    :param user_id: str representing the user ID
    :return: int representing the number of voices associated with the user
    """
    stmt = (
        select(func.count())
        .where(Voice.user_id == user_id)
        .filter(and_(~Voice.is_common, ~Voice.is_deleted))
    )
    result = await db.execute(stmt)
    return result.scalar_one() or 0


def calculate_voices_data(voice_limit: int, voice_count: int) -> Dict[str, int]:
    """
    Calculate the voices data based on the voice limit and voice count.

    :param voice_limit: The maximum number of voices allowed.
    :param voice_count: The current number of voices used.
    :return: A dictionary containing the voice limit, voices used, and voices remaining.
    :raises VoiceUsageExceededError: If the voice usage exceeds the voice limit.
    """
    voices_used = min(voice_count, voice_limit)
    voices_remaining = voice_limit - voices_used

    if voices_remaining <= 0:
        raise VoiceUsageExceededError()

    return {
        "voice_limit": voice_limit,
        "voices_used": voices_used,
        "voices_remaining": voices_remaining,
    }
