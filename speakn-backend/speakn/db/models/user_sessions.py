import uuid
from datetime import datetime
from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy import Boolean, DateTime, ForeignKey, String, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import Mapped, mapped_column, relationship

from speakn.db.base import Base

ID_LENGTH = 36


class UserSession(Base):
    """
    UserSession model for the database.

    Represents a user's session in the application with attributes
    such as session_id, ip_address, and login/logout timestamps.

    :param id: Unique identifier for the user session.
    :type id: String
    :param user_id: Foreign key to the associated user.
    :type user_id: String
    :param session_id: Identifier for the user's session.
    :type session_id: String
    :param logged_in_at: Timestamp representing when the user
                         logged in.
    :type logged_in_at: DateTime
    :param logged_out_at: Timestamp representing when the user
                          logged out, if applicable.
    :type logged_out_at: DateTime
    :param user: Relationship with the User model.
    :type user: User
    """

    __tablename__ = "user_sessions"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"))
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=True)
    logged_in_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    logged_out_at: Mapped[Optional[datetime]] = mapped_column(DateTime)

    user = relationship("User", back_populates="user_session")


async def _create_new_session(
    db: AsyncSession,
    user_id: str,
    is_active: bool,
) -> UserSession:
    """
    Create a new user session in the database.

    :param db: Database session.
    :type db: AsyncSession
    :param user_id: ID of the user associated with the session.
    :type user_id: str
    :param is_active: Flag indicating if the session is active.
    :type is_active: bool
    :return: The newly created UserSession object.
    :rtype: UserSession
    """
    session_id = str(uuid.uuid4())
    new_session = UserSession(
        id=session_id,
        user_id=user_id,
        is_active=is_active,
        logged_in_at=datetime.utcnow(),
    )
    db.add(new_session)
    await db.commit()
    return new_session


async def _update_session(
    db: AsyncSession,
    session_id: str,
    update_values: dict[str, Any],
) -> UserSession:
    """
    Update an existing user session in the database.

    :param db: Database session.
    :type db: AsyncSession
    :param session_id: ID of the session to be updated.
    :type session_id: str
    :param update_values: Dictionary containing the fields to be updated.
    :type update_values: dict
    :return: The updated UserSession object.
    :rtype: UserSession
    """
    await db.execute(
        update(UserSession).where(UserSession.id == session_id).values(**update_values),
    )

    return await _get_updated_session(db, session_id)


async def _get_updated_session(db: AsyncSession, session_id: str) -> UserSession:
    """
    Retrieve the updated user session from the database.

    :param db: Database session.
    :type db: AsyncSession
    :param session_id: ID of the session to be retrieved.
    :type session_id: str
    :return: The updated UserSession object.
    :rtype: UserSession
    :raises HTTPException: If the session does not exist.
    """
    try:
        query = select(UserSession).where(UserSession.id == session_id)
        result = await db.execute(query)
        session = result.scalars().one()
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(err),
        )

    return session


async def update_user_session(
    db: AsyncSession,
    session_data: dict[str, Any],
) -> UserSession:
    """
    Update the user session in the database.

    :param db: Database session.
    :type db: AsyncSession
    :param session_data: Dictionary containing the session data.
    :type session_data: dict
    :return: The updated or created UserSession object.
    :rtype: UserSession
    """
    is_active = session_data["is_active"]

    if not is_active:
        logged_out_at = session_data["logged_out_at"]
        session_id = session_data["session_id"]
        update_values = {"logged_out_at": logged_out_at, "is_active": is_active}
        return await _update_session(db, session_id, update_values)

    user_id = session_data["user_id"]
    return await _create_new_session(db, user_id, is_active)


async def validate_session(
    db: AsyncSession,
    session_id: str,
) -> UserSession:
    """
    Validate the existence of a session in the database.

    :param db: Database session.
    :type db: AsyncSession
    :param session_id: The session identifier.
    :type session_id: str
    :return: The UserSession object if it exists.
    :rtype: UserSession
    :raises HTTPException: If the session_id does not exist in the database.
    """
    # Query the database to find the session with the given session_id
    query = select(UserSession).where(UserSession.id == session_id)
    result = await db.execute(query)

    # Fetch the actual session from the result
    actual_session = result.scalars().first()

    # If the session doesn't exist, raise an HTTPException
    if not actual_session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )

    return actual_session
