from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import mapped_column, relationship

from speakn.db.base import Base


class Voice(Base):
    """
    Model representing a voice created by a user.

    Attributes
    ----------
    voice_id : str
        The unique identifier of the voice from ElevenLabs API and the primary key.
    user_id : int
        The identifier of the user who created the voice.
    name : str
        The name of the voice.
    description : str
        The description of the voice.
    labels : JSONB
        The labels associated with the voice.
    created_at : DateTime
        The timestamp when the voice was created.
    is_common : Boolean
        The common voice for all users.
    """

    __tablename__ = "voices"

    voice_id = mapped_column(String, primary_key=True)
    user_id = mapped_column(String, ForeignKey("users.id"), nullable=True)
    name = mapped_column(String, nullable=False)
    description = mapped_column(String)
    labels = mapped_column(JSONB)
    created_at = mapped_column(DateTime, default=datetime.utcnow)
    is_common = mapped_column(Boolean, default=False, nullable=False)
    preview_url = mapped_column(String, nullable=True)
    is_deleted = mapped_column(Boolean, default=False, nullable=False)

    user = relationship("User", back_populates="voice")
    histories = relationship("History", back_populates="voice")
