import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from speakn.db.base import Base

ID_LENGTH = 36


class CharacterUsage(Base):
    """
    Represents the usage of characters by a user within a certain time period.

    :param id: The unique identifier of the character usage.
    :type id: str
    :param user_id: The unique identifier of the user associated with the
                    character usage.
    :type user_id: str
    :param start_date: The start date of the time period for which the character
                     usage is being tracked.
    :type start_date: datetime.datetime
    :param end_date: The end date of the time period for which the character
                     usage is being tracked.
    :type end_date: datetime.datetime
    :param characters_used: The number of characters used by the user within
                            the time period.
    :type characters_used: int
    :param character_limit: The maximum number of characters allowed to be used by the
                            user within the time period.
    :type character_limit: int
    :param subscription_id: The unique identifier of the subscription associated with
                            the character usage.
    :type subscription_id: str
    :param created_at: The date and time when the character usage was created.
    :type created_at: datetime.datetime
    """

    __tablename__ = "character_usage"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False)
    start_date: Mapped[datetime] = mapped_column(Date, nullable=False)
    end_date: Mapped[Optional[datetime]] = mapped_column(
        Date,
        nullable=True,
        default=None,
    )
    characters_used: Mapped[int] = mapped_column(Integer, default=0)
    character_limit: Mapped[int] = mapped_column(Integer, default=1000)
    subscription_id: Mapped[str] = mapped_column(
        String,
        ForeignKey("user_subscriptions.id"),
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="character_usage")
    user_subscription = relationship(
        "UserSubscription",
        back_populates="character_usage",
    )
