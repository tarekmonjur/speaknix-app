import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, String

from speakn.db.base import Base

ID_LENGTH = 36


class RevokedToken(Base):
    """
    Represents a revoked token in the database.

    :ivar id: Unique ID for the token.
    :vartype id: str
    :ivar jti: JWT token identifier.
    :vartype jti: String
    :ivar revoked_at: Time at which the token was revoked.
    :vartype revoked_at: DateTime
    """

    __tablename__ = "revoked_tokens"

    id = Column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    jti = Column(String, unique=True, index=True)
    revoked_at = Column(DateTime, default=datetime.utcnow)
