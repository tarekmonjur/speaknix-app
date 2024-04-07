import json
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from typing import Any, Dict

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.encoders import jsonable_encoder
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.crud.revoked_token import is_token_revoked
from speakn.db.dependencies import get_db_session
from speakn.db.exceptions import DatabaseError, UserNotFoundError
from speakn.db.models.user import User, get_user_by_id
from speakn.services.redis.dependency import get_redis_pool
from speakn.settings import settings

ACCESS_TOKEN_TYPE = "access"  # noqa: S105


def _raise_unauthorized(detail: str) -> None:
    """Raise an HTTPException with status code 401.

    :param detail: The detail message.
    :type detail: str
    :raises HTTPException: The HTTPException with status code 401.
    """
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)


def _decode_token(token: str) -> Dict[str, Any]:
    try:
        return jwt.decode(
            token,
            settings.secret_key,
            algorithms=[settings.ALGORITHM],
        )
    except jwt.PyJWTError as decode_err:
        _raise_unauthorized(str(decode_err))

    raise AssertionError("Should never reach this point")


def _validate_token_type(payload: Dict[str, Any]) -> None:
    if "token_type" not in payload or payload["token_type"] != ACCESS_TOKEN_TYPE:
        _raise_unauthorized("Access token required for this route")


async def _check_token_revocation(
    db: AsyncSession,
    payload: Dict[str, Any],
) -> None:
    is_revoked = await is_token_revoked(
        db=db,
        jti=str(payload.get("jti")),
    )
    if is_revoked:
        _raise_unauthorized("Token has been revoked, please log in again")


async def _get_user_from_payload(
    db: AsyncSession,
    payload: Dict[str, Any],
    redis: Redis,
) -> User:
    user_payload = payload.get("sub")
    user_id = user_payload.get("id")  # type: ignore

    cached_user = await redis.get(str(user_id))
    if cached_user:
        user_data = json.loads(cached_user)
        return User(**user_data)
    try:
        user = await get_user_by_id(db, str(user_id))
        await redis.set(str(user_id), json.dumps(user.to_dict()))
        return user
    except UserNotFoundError:
        _raise_unauthorized("User does not exist")
    except DatabaseError as db_err:
        _raise_unauthorized(str(db_err))

    raise AssertionError("Should never reach this point")


TOKEN_PREFIX = "Bearer "  # noqa: S105
bearer_scheme = HTTPBearer()


async def verify_token(
    credentials: HTTPAuthorizationCredentials,
    db: AsyncSession,
    redis: Redis,
) -> Dict[str, Any]:
    """
    Verify the token and return the user data.

    :param credentials: The credentials object.
    :type credentials: HTTPAuthorizationCredentials
    :param db: Database session instance.
    :type db: AsyncSession
    :param redis: Redis connection pool instance.
    :type redis: Redis
    :return: The User object.
    """
    token = credentials.credentials
    payload = _decode_token(token)

    _validate_token_type(payload)
    user = await _get_user_from_payload(db, payload, redis)
    await _check_token_revocation(db, payload)
    if not user.is_active:
        _raise_unauthorized("User is not active")

    return {"user": user, "payload": payload}


async def verify_and_return_token(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db_session),
    redis: Redis = Depends(get_redis_pool),
) -> Dict[str, Any]:
    """
    Verify the token and return its details.

    :param credentials: Token credentials.
    :type credentials: HTTPAuthorizationCredentials
    :param db: The database session.
    :type db: AsyncSession
    :param redis: The Redis connection pool.
    :type redis: Redis
    :return: Dictionary containing user details and token payload.
    :rtype: Dict[str, Any]
    """
    return await verify_token(db=db, credentials=credentials, redis=redis)


class CustomJSONEncoder(json.JSONEncoder):
    """
    Custom JSON encoder to handle additional types.

    This encoder can handle the following types:
    - date and datetime objects are converted to ISO format strings.
    - Decimal objects are converted to strings.
    - BaseModel objects are converted to JSON using the jsonable_encoder function.

    Usage:
    ```
    json.dumps(data, cls=CustomJSONEncoder)
    ```
    """

    def default(self, obj):
        """
        Serialize ``obj`` to a JSON formatted ``str``.

        :param obj: The object to be serialized.
        :type obj: Any
        :return: The serialized JSON formatted string.
        :rtype: str
        """
        if isinstance(obj, (date, datetime)):
            return obj.isoformat()
        if isinstance(obj, Decimal):
            return str(obj)
        if isinstance(obj, BaseModel):
            return jsonable_encoder(obj)
        return super().default(obj)


@dataclass
class CombinedDependencies:
    """
    A dataclass representing the combined dependencies required by the API.

    :param db: An instance of AsyncSession representing the database connection.
    :type db: AsyncSession
    :param payload: A dictionary containing the payload data.
    :type payload: Dict[str, Any]
    :param redis: An instance of Redis representing the Redis connection.
    :type redis: Redis
    """

    db: AsyncSession
    payload: Dict[str, Any]
    redis: Redis


def get_combined_dependencies(
    db: AsyncSession = Depends(get_db_session),
    payload: Dict[str, Any] = Depends(verify_and_return_token),
    redis: Redis = Depends(get_redis_pool),
) -> CombinedDependencies:
    """
    Returns an instance of CombinedDependencies.

    :param db: AsyncSession object representing the database session.
    :param payload: Dictionary containing the token payload.
    :param redis: Redis object representing the Redis connection pool.
    :return: CombinedDependencies object containing the
             combined dependencies.
    """
    return CombinedDependencies(db=db, payload=payload, redis=redis)
