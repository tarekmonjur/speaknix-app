from datetime import datetime
from typing import Optional

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.exceptions import DatabaseError
from speakn.db.models.refresh_tokens import RefreshToken


async def add_or_update_refresh_token(
    db: AsyncSession,
    user_id: str,
    refresh_token: Optional[str],
    expires_at: Optional[datetime],
    jti: Optional[str],
) -> RefreshToken:
    """
    Add or update the refresh token for a specific user in the database.

    :param db: The database session.
    :param user_id: The ID of the user associated with the token.
    :param refresh_token: The new refresh token string or None.
    :param expires_at: The timestamp when the token expires.
    :param jti: JWT token identifier.
    :return: The created or updated RefreshToken object.
    :raises HTTPException: If an error occurs during database operations.
    """
    try:
        existing_token = await get_refresh_token_for_user(db, user_id)

        if existing_token:
            existing_token.refresh_token = refresh_token  # type:ignore
            existing_token.expires_at = expires_at  # type:ignore
            existing_token.jti = jti  # type:ignore
        else:
            existing_token = RefreshToken(
                user_id=user_id,
                refresh_token=refresh_token,
                expires_at=expires_at,
                jti=jti,
            )
            db.add(existing_token)

        await db.commit()
        return existing_token
    except DatabaseError as err:
        await db.rollback()
        raise HTTPException(
            status_code=err.status_code,
            detail=str(err),
        )


async def get_refresh_token_for_user(
    db: AsyncSession,
    user_id: str,
) -> Optional[RefreshToken]:
    """
    Retrieve the refresh token associated with a specific user.

    :param db: The database session.
    :param user_id: The ID of the user.
    :return: The RefreshToken object for the user, or None if not found.
    :raises HTTPException: If an error occurs.
    """
    try:
        # Build a select statement to retrieve the RefreshToken
        stmt = select(RefreshToken).where(RefreshToken.user_id == user_id)

        # Execute the select statement and return the first result or None
        result = await db.execute(stmt)
        return result.scalar_one_or_none()
    except DatabaseError as err:
        await db.rollback()
        raise HTTPException(
            status_code=err.status_code,
            detail=str(err),
        )


async def revoke_refresh_token_for_user(
    db: AsyncSession,
    user_id: str,
) -> None:
    """
    Remove the refresh token associated with a specific user.

    :param db: The database session.
    :param user_id: The ID of the user.
    :raises HTTPException: If an error occurs.
    """
    try:
        refresh_token = await get_refresh_token_for_user(db, user_id)
        if refresh_token:
            await db.delete(refresh_token)
            await db.commit()
    except DatabaseError as err:
        await db.rollback()
        raise HTTPException(
            status_code=err.status_code,
            detail=str(err),
        )
