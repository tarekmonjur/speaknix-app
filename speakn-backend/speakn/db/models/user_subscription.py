import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from speakn.db.base import Base

ID_LENGTH = 36


class UserSubscription(Base):
    """
    Represents a user's subscription to a plan.

    :param id: The unique identifier for the subscription.
    :type id: str
    :param user_id: The unique identifier for the user associated with the subscription.
    :type user_id: str
    :param stripe_product_id: The unique identifier for the Stripe product associated
                              with the subscription.
    :type stripe_product_id: str
    :param start_date: The date the subscription started.
    :type start_date: datetime.date
    :param end_date: The date the subscription ends.
    :type end_date: Optional[datetime.date]
    :param status: The status of the subscription.
    :type status: str
    :param plan_name: The name of the subscription plan.
    :type plan_name: str
    :param voice_limit: The maximum number of voices allowed for the subscription.
    :type voice_limit: int
    :param character_limit: The maximum number of characters allowed for
                            the subscription.
    :type character_limit: int
    :param models_allowed: The comma-separated string of allowed models
                           for the subscription.
    :type models_allowed: str
    :param created_at: The date the subscription was created.
    :type created_at: datetime.datetime
    """

    __tablename__ = "user_subscriptions"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False)
    stripe_product_id: Mapped[str] = mapped_column(
        String,
        primary_key=True,
        nullable=False,
    )
    start_date: Mapped[datetime] = mapped_column(Date, default=datetime.utcnow)
    end_date: Mapped[Optional[datetime]] = mapped_column(
        Date,
        nullable=True,
        default=None,
    )
    status: Mapped[str] = mapped_column(String, nullable=False)
    plan_name: Mapped[str] = mapped_column(String, nullable=False)
    voice_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    character_limit: Mapped[int] = mapped_column(Integer, nullable=False)
    models_allowed: Mapped[str] = mapped_column(
        String,
        nullable=False,
    )  # comma-separated string for multiple models
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="subscriptions", foreign_keys=[user_id])
    character_usage = relationship("CharacterUsage", back_populates="user_subscription")
