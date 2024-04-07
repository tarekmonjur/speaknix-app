import uuid
from datetime import datetime

from sqlalchemy import TIMESTAMP, Column, ForeignKey, String, Text, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import relationship

from speakn.db.base import Base

ID_LENGTH = 36


class UserMessage(Base):
    """
    SQLAlchemy model for storing health data messages in the database.

    :param id: Unique identifier for the health data message.
    :type id: str
    :param user_id: ID of the user associated with the message.
    :type user_id: str
    :param role: The role of the message (user or assistant).
    :type role: str
    :param content: The content of the message (prompt or response).
    :type content: str
    :param timestamp: The timestamp when the message was created.
    :type timestamp: datetime.datetime
    """

    __tablename__ = "user_messages"

    id = Column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id = Column(String(ID_LENGTH), ForeignKey("users.id"), nullable=False)
    role = Column(String(10), nullable=False)
    content = Column(Text, nullable=False)
    timestamp = Column(TIMESTAMP, nullable=False)
    user = relationship("User", back_populates="messages")

    @staticmethod
    async def add_user_message(db: AsyncSession, user_id: str, role: str, content: str):
        """
        Add a new user message to the database.

        :param db: Database session.
        :param user_id: ID of the user.
        :param role: Role of the message (user or assistant).
        :param content: Content of the message.
        :return: The newly created UserMessage object.
        """
        new_message = UserMessage(
            user_id=user_id,
            role=role,
            content=content,
            timestamp=datetime.utcnow(),
        )
        db.add(new_message)
        await db.commit()
        await db.refresh(new_message)
        return new_message

    @staticmethod
    async def fetch_user_messages(db: AsyncSession, user_id: str):
        """
        Fetch all messages for a specific user.

        :param db: Database session.
        :param user_id: ID of the user whose messages are to be fetched.
        :return: List of UserMessage objects.
        """
        result = await db.execute(
            select(UserMessage).where(UserMessage.user_id == user_id),
        )
        return result.scalars().all()
