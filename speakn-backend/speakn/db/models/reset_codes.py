import secrets
import uuid
from datetime import datetime, timedelta

from sqlalchemy import Boolean, DateTime, ForeignKey, String, false, select, true
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column, relationship

from speakn.db.base import Base
from speakn.services.aws.ses import EmailService

ID_LENGTH = 36


class ResetCode(Base):
    """
    Represents a reset code for a user account.

    :param id: The unique identifier of the reset code.
    :type id: str
    :param user_id: The unique identifier of the user associated with the reset code.
    :type user_id: str
    :param reset_code: The reset code.
    :type reset_code: str
    :param created_at: The date and time when the reset code was created.
    :type created_at: datetime
    :param expires_at: The date and time when the reset code expires.
    :type expires_at: datetime
    :param is_expired: A flag indicating whether the reset code has expired.
    :type is_expired: bool
    :param updated_at: The date and time when the reset code was last updated.
    :type updated_at: datetime
    :param is_validated: A flag indicating whether the reset code has been validated.
    :type is_validated: bool
    """

    __tablename__ = "reset_codes"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"))
    reset_code: Mapped[str] = mapped_column(
        String,
        unique=True,
        index=True,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    is_expired: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )
    is_validated: Mapped[bool] = mapped_column(Boolean, default=False)

    # Define a relationship with the User model if you have one
    user = relationship("User", back_populates="reset_code")

    @staticmethod
    def generate_reset_code() -> str:
        """
        Generates a new reset code.

        :return: The generated reset code.
        :rtype: str
        """
        return secrets.token_hex(6)

    @staticmethod
    async def add_reset_code(session: AsyncSession, user_id: str, code: str):
        """
        Adds a new reset code to the database.

        :param session: The database session.
        :type session: AsyncSession
        :param user_id: The unique identifier of the user associated
                        with the reset code.
        :type user_id: str
        :param code: The reset code.
        :type code: str
        """
        reset_code = ResetCode(
            user_id=user_id,
            reset_code=code,
            expires_at=datetime.utcnow() + timedelta(minutes=10),
        )
        session.add(reset_code)
        await session.commit()

    @staticmethod
    async def mark_as_expired(session: AsyncSession, user_id: str, code: str):
        """
        Marks a reset code as expired.

        :param session: The database session.
        :type session: AsyncSession
        :param user_id: The unique identifier of the user
                        associated with the reset code.
        :type user_id: str
        :param code: The reset code.
        :type code: str
        """
        result = await session.execute(
            select(ResetCode).filter_by(user_id=user_id, reset_code=code),
        )
        reset_code = result.scalar_one_or_none()
        if reset_code:
            reset_code.is_expired = True
            await session.commit()

    @staticmethod
    async def mark_as_validated(session: AsyncSession, user_id: str, code: str):
        """
        Marks a reset code as validated.

        :param session: The database session.
        :type session: AsyncSession
        :param user_id: The unique identifier of the user
                        associated with the reset code.
        :type user_id: str
        :param code: The reset code.
        :type code: str
        """
        result = await session.execute(
            select(ResetCode).filter_by(user_id=user_id, reset_code=code),
        )
        reset_code = result.scalar_one_or_none()
        if reset_code:
            reset_code.is_validated = True
            await session.commit()

    @staticmethod
    def send_reset_code(email: str, name: str, code: str):
        """
        Sends a reset code to the specified email.

        :param email: The email address to send the reset code to.
        :type email: str
        :param name: The name of the user associated with the reset code.
        :type name: str
        :param code: The reset code.
        :type code: str
        """
        email_service = EmailService()
        email_service.send_templated_email(
            to_email=email,
            template_name="Reset-Email",
            template_data={"name": name, "reset_code": code},
        )

    @staticmethod
    async def is_code_valid(
        session: AsyncSession,
        user_id: str,
        code: str,
        is_validation: bool,
    ) -> bool:
        """
        Check if a reset code is valid for a given user.

        :param session: AsyncSession object representing a session with the database.
        :param user_id: str representing the user id.
        :param code: str representing the reset code.
        :param is_validation: bool indicating whether the code is being
                              validated or not.
        :return: bool indicating whether the reset code is valid or not.
        """
        base_query = select(ResetCode).filter(
            ResetCode.user_id == user_id,
            ResetCode.reset_code == code,
            ResetCode.is_expired == false(),
            ResetCode.expires_at >= datetime.utcnow(),
        )

        if is_validation:
            reset_code = await session.execute(
                base_query.filter(ResetCode.is_validated == true()),
            )
        else:
            reset_code = await session.execute(base_query)

        result = reset_code.scalar_one_or_none()

        if result:
            if is_validation:
                await ResetCode.mark_as_expired(session, user_id, code)
            else:
                await ResetCode.mark_as_validated(session, user_id, code)

        return result is not None
