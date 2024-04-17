import json
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.dependencies import get_db_session
from speakn.db.models.labels import Labels
from speakn.services.redis.dependency import get_redis_pool
from speakn.static.generate_labels import populate_labels
from speakn.web.api.dependancies import CustomJSONEncoder
from speakn.web.api.schemas import ResponseModel
from speakn.web.api.schemas import to_json_response as convert_to_json

router = APIRouter(tags=["Labels"])


async def get_labels_data(db: AsyncSession) -> List[Dict[str, Any]]:
    """
    Retrieve labels data from the database.

    :param db: The database session.
    :type db: AsyncSession
    :return: A list of dictionaries representing the labels data.
    :rtype: List[Dict[str, Any]]
    """
    labels_data = await Labels.get_labels(db=db)
    if not labels_data:
        labels_data = await populate_labels(db=db)
        await Labels.populate_labels_data(db=db, labels_data=labels_data)
        labels_data = await Labels.get_labels(db=db)
    return labels_data


async def get_or_set_labels_data(
    db: AsyncSession,
    redis: Redis,
    cache_key: str,
) -> List[Dict[str, Any]]:
    """
    Retrieve labels data from cache if available.

    :param db: The database session.
    :type db: AsyncSession
    :param redis: The Redis client.
    :type redis: Redis
    :param cache_key: The key used to store the labels data in the cache.
    :type cache_key: str
    :return: The labels data.
    :rtype: List[Dict[str, Any]]
    """
    cached_data = await redis.get(cache_key)
    if cached_data:
        return json.loads(cached_data)

    labels_data = await get_labels_data(db=db)

    await redis.set(
        cache_key,
        json.dumps(labels_data, cls=CustomJSONEncoder),
        ex=60 * 60 * 24 * 5,
    )
    return labels_data


@router.get("/labels")
async def labels(
    db: AsyncSession = Depends(get_db_session),
    redis: Redis = Depends(get_redis_pool),
) -> JSONResponse:
    """
    Retrieve labels data from the database and cache.

    :param db: AsyncSession object representing the database session.
    :param redis: Redis object representing the Redis connection pool.
    :return: JSONResponse object containing the labels data.
    """
    cache_key = "labels"
    labels_data = await get_or_set_labels_data(db, redis, cache_key)

    return convert_to_json(
        response_model=ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Labels retrieved successfully",
            data={"labels": labels_data},
        ),
    )
