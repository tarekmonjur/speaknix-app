import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from speakn.db.base import Base

ID_LENGTH = 36


class RefreshToken(Base):
    """
    Database model to store refresh tokens for user authentication.

    This model represents refresh tokens used in user authentication systems.
    It includes information about the user associated with the token, the
    token itself, creation time, expiration time, and update time.

    Attributes:
        id (int): The unique identifier for the refresh token.
        user_id (int): The foreign key linking the token to a user.
        refresh_token (str): The actual refresh token string.
        created_at (datetime): The timestamp when the token was created.
        expires_at (datetime): The timestamp when the token expires.
        updated_at (datetime): The timestamp of the last update to the token.
        updated_at (str): The JTI of the token.

    Relationships:
        user (relationship): A relationship with the User model if available.
    """

    __tablename__ = "refresh_tokens"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"))
    refresh_token: Mapped[str] = mapped_column(
        String,
        unique=True,
        index=True,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )
    jti: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=True)

    user = relationship("User", back_populates="refresh_token")
