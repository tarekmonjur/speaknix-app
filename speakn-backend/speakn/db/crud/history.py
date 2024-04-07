from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from pydantic import ValidationError
from redis.asyncio import Redis
from sqlalchemy import and_, desc, func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import joinedload

from speakn.db.crud.voice import get_voice_by_id
from speakn.db.models.history import History
from speakn.web.api.elevenlabs.history.models import HistoryModel
from speakn.web.api.schemas import PaginationModel


@dataclass
class HistoryQuery:
    """
    Represents a query for retrieving history items.

    :param user_id: ID of the user whose history to retrieve.
    :param page: Page number for pagination (default is 1).
    :param per_page: Number of history items to retrieve per page (default is 10).
    :param start_after_history_item_id: ID after which to start
                                        retrieving history items (optional).
    :param voice_id: (Optional) ID of the voice to further filter
                     history items.
    """

    user_id: Optional[str] = None
    page: int = 1
    per_page: int = 10
    start_after_history_item_id: Optional[str] = None
    voice_id: Optional[str] = None
    is_api: Optional[bool] = False


def raise_history_not_found() -> None:
    """
    Raise an HTTPException indicating that the history was not found.

    :raises HTTPException: If the history is not found.
    """
    raise HTTPException(
        detail="History not found",
        status_code=status.HTTP_404_NOT_FOUND,
    )


async def _query_user_histories(
    db: AsyncSession,
    query: Any,
) -> List[History]:
    """
    Query the database to retrieve user histories based on the provided query.

    :param db: Database session.
    :param query: SQLAlchemy query for history items.
    :return: List of History objects.

    Usage:
    ::

        # Example usage of _query_user_histories
        query = select(History).where(History.user_id == "user123")
        histories = await _query_user_histories(db_session, query)
        for history in histories:
            print(history.content)
    """
    result = await db.execute(query)
    result = result.scalars().all()
    return list(result)


def _build_base_history_query(query_params: HistoryQuery) -> Any:
    """
    Builds the base query without pagination.

    :param query_params: Query parameters for history retrieval.
    :type query_params: HistoryQuery
    :return: SQLAlchemy Select query.
    """
    query = select(History).where(History.user_id == query_params.user_id)

    if query_params.voice_id:
        query = query.filter(History.voice_id == query_params.voice_id)

    if query_params.start_after_history_item_id:
        query = query.filter(
            History.history_item_id > query_params.start_after_history_item_id,
        )
    return query.order_by(desc(History.created_at))


def _apply_pagination(query: Any, query_params: HistoryQuery) -> Any:
    """
    Applies pagination to the query.

    :param query: SQLAlchemy query for history items.
    :type query: Any
    :param query_params: Query parameters for pagination.
    :type query_params: HistoryQuery
    :return: Paginated SQLAlchemy Select query.
    """
    return (
        query.offset((query_params.page - 1) * query_params.per_page)
        .limit(
            query_params.per_page,
        )
        .options(joinedload(History.voice))
    )


async def get_histories(db: AsyncSession, query_params: HistoryQuery) -> Dict[str, Any]:
    """
    Retrieve a list of history items filtered by user_id and optionally voice_id.

    :param db: Database session.
    :param query_params: Query parameters for history retrieval.
    :return: Dictionary containing a list of HistoryModel items and
             pagination information.
    :raises HTTPException: If an error occurs.

    Usage:
    ::

        # Example usage of get_histories
        query_params = HistoryQuery(user_id="user123", voice_id="voice789", per_page=20)
        histories = await get_histories(db_session, query_params)
        for history in histories["histories"]:
            print(history.content)
    """
    try:
        base_query = _build_base_history_query(query_params)
        user_histories = await _query_user_histories(
            db,
            _apply_pagination(base_query, query_params),
        )

        total_items = await db.scalar(
            select(func.count()).select_from(base_query.subquery()),
        )

        return {
            "history": [HistoryModel.from_base(history) for history in user_histories],
            "pagination": PaginationModel(
                total_items=total_items,
                items_per_page=query_params.per_page,
                page=query_params.page,
            ),
        }
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def get_history_item_by_id(
    db: AsyncSession,
    history_item_id: str,
    user_id: str,
) -> History:
    """
    Retrieve a specific history item by its ID.

    :param user_id: User ID of the user.
    :param db: Database AsyncSession.
    :param history_item_id: ID of the history item to retrieve.
    :return: History item if found.
    :raises HTTPException: If the history item is not found or an error occurs.
    """
    try:
        stmt = (
            select(History)
            .options(joinedload(History.voice))
            .filter(
                and_(
                    History.history_item_id == history_item_id,
                    History.user_id == user_id,
                ),
            )
        )
        result = (await db.execute(stmt)).scalars().first()
        if not result:
            raise HTTPException(
                detail="History not found",
                status_code=status.HTTP_404_NOT_FOUND,
            )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=repr(err),
        )
    return result


async def get_histories_from_list(
    db: AsyncSession,
    history_item_ids: List[str],
    user_id: str,
) -> List[History]:
    """
    Retrieve specific history items based on their IDs and user_id.

    :param db: Database AsyncSession.
    :param history_item_ids: List of history item IDs to retrieve.
    :param user_id: User ID of the user.
    :return: List of History items that match.
    :raises HTTPException: If no history items are found or an error occurs.
    """
    try:
        stmt = select(History).filter(
            History.history_item_id.in_(history_item_ids)  # noqa: WPS465
            & (History.user_id == user_id),
        )
        results = (await db.execute(stmt)).scalars().all()
        if not results:
            raise HTTPException(
                detail="No matching history items found for the given IDs and user.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=repr(err),
        )
    return list(results)


async def delete_history_item(
    db: AsyncSession,
    history_item_id: str,
    user_id: str,
) -> Optional[bool]:
    """
    Delete a specific history item by its ID.

    :param db: Database AsyncSession.
    :param history_item_id: ID of the history item to delete.
    :param user_id: User ID of the user.
    :return: True if the item was deleted, False otherwise.
    :raises HTTPException: If an error occurs.

    Usage:
    ::

        # Example usage of delete_history_item
        history_item_id = "12345"
        deleted = await delete_history_item(db_session, history_item_id)
        if deleted:
            print("History item deleted successfully.")
    """
    try:
        stmt = select(History).filter(
            (History.history_item_id == history_item_id)  # noqa: WPS465
            & (History.user_id == user_id),
        )
        item = await db.execute(stmt)
        if item:
            await db.delete(item)
            await db.commit()
            return True
        return False
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def download_history_items(
    db: AsyncSession,
    history_item_ids: List[str],
    user_id: str,
) -> Optional[List[History]]:
    """
    Download the specified history items by their IDs.

    :param db: Database AsyncSession.
    :param history_item_ids: List of history item IDs to download.
    :param user_id: User ID of the user.
    :return: List of downloaded History items.
    :raises HTTPException: If an error occurs.

    Usage:
    ::

        # Example usage of download_history_items
        item_ids = ["12345", "67890"]
        downloaded_histories = await download_history_items(db_session, item_ids)
        for history in downloaded_histories:
            print(history.content)
    """
    try:
        stmt = select(History).filter(
            (History.history_item_id.in_(history_item_ids))  # noqa: WPS465
            & (History.user_id == user_id),
        )
        result = await db.execute(stmt)
        return list(result.scalars().all())
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def add_history_item(db: AsyncSession, history: History) -> Optional[History]:
    """
    Add a history item to the database.

    :param db: Database AsyncSession.
    :param history: History item to add.
    :return: The newly created History item.
    :raises HTTPException: If an error occurs.

    Usage:
    ::

        # Example usage of add_history_item
        new_history = History(...)  # Create a new History instance
        added_history = await add_history_item(db_session, new_history)
        if added_history:
            print("History item added successfully.")
    """
    await get_voice_by_id(
        db=db,
        voice_id=str(history.voice_id),
        user_id=str(history.user_id),
    )
    try:
        db.add(history)
        await db.commit()
        stmt = (
            select(History)
            .options(joinedload(History.voice))
            .filter(History.history_item_id == history.history_item_id)
        )
        return (await db.execute(stmt)).scalars().first()
    except (IntegrityError, SQLAlchemyError, ValidationError, Exception) as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def delete_history_from_redis(redis: Redis) -> None:
    """
    Delete all history keys from Redis.

    :param redis: Redis instance.
    :type redis: Redis
    """
    cursor = 0
    keys_to_delete = []  # type:ignore
    while cursor or not keys_to_delete:
        cursor, keys = await redis.scan(cursor, match="history-*", count=100)
        keys_to_delete.extend(keys)

    if keys_to_delete:
        await redis.delete(*keys_to_delete)
