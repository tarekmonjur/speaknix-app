from datetime import datetime
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.exceptions import DatabaseError
from speakn.db.models.reset_codes import ResetCode


async def add_or_update_reset_code(
    db: AsyncSession,
    user_id: str,
    reset_code: Optional[str],
    expires_at: Optional[datetime],
) -> ResetCode:
    """
    Add or update the refresh token for a specific user in the database.

    :param db: The database session.
    :param user_id: The ID of the user associated with the token.
    :param reset_code: The new refresh token string.
    :param expires_at: The timestamp when the token expires.
    :return: The created or updated ResetCode object.
    :raises HTTPException: If an error occurs.
    """
    try:
        existing_code = await get_reset_code_for_user(db, user_id)

        if existing_code:
            # Update the existing token with the new values
            existing_code.reset_code = reset_code  # type:ignore
            existing_code.expires_at = expires_at  # type:ignore
        else:
            # If no existing token is found, create a new one
            existing_code = ResetCode(
                user_id=user_id,
                reset_code=reset_code,
                expires_at=expires_at,
            )
            db.add(existing_code)

        await db.commit()
        return existing_code
    except DatabaseError as err:
        await db.rollback()
        raise HTTPException(
            status_code=err.status_code,
            detail=str(err),
        )


async def get_reset_code_for_user(
    db: AsyncSession,
    user_id: str,
) -> Optional[ResetCode]:
    """
    Retrieve the refresh token associated with a specific user.

    :param db: The database session.
    :param user_id: The ID of the user.
    :return: The ResetCode object for the user, or None if not found.
    :raises HTTPException: If reset code is not found.
    :raises HTTPException: If an error occurs.
    """
    try:
        stmt = select(ResetCode).where(ResetCode.user_id == user_id)

        result = await db.execute(stmt)

        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Reset code not found",
            )

        return result.scalar_one_or_none()
    except DatabaseError as err:
        await db.rollback()
        raise HTTPException(
            status_code=err.status_code,
            detail=str(err),
        )


async def revoke_reset_code_for_user(
    db: AsyncSession,
    user_id: str,
) -> None:
    """
    Remove the refresh token associated with a specific user.

    :param db: The database session.
    :param user_id: The ID of the user.
    :raises HTTPException: If any error occurs.
    """
    try:
        reset_code = await get_reset_code_for_user(db, user_id)
        if reset_code:
            await db.delete(reset_code)
            await db.commit()
    except DatabaseError as err:
        await db.rollback()
        raise HTTPException(
            status_code=err.status_code,
            detail=str(err),
        )


async def verify_reset_code(db: AsyncSession, code: str) -> Optional[ResetCode]:
    """
    Get a ResetCode by email.

    :param db: Database session.
    :param code: Code to filter by.
    :return: The ResetCode object if found.
    :raises DatabaseError: If any other database error occurs.
    """
    try:
        query = select(ResetCode).where(ResetCode.reset_code == code)
        result = await db.execute(query)
        return result.scalars().first()
    except SQLAlchemyError as err:
        raise DatabaseError(f"Failed to get user: {err}")
