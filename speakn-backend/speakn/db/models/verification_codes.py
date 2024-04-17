import secrets
import uuid
from datetime import datetime, timedelta

from sqlalchemy import Boolean, DateTime, String, and_, false, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Mapped, mapped_column

from speakn.db.base import Base
from speakn.services.aws.ses import EmailService

ID_LENGTH = 36


class VerificationCode(Base):
    """
    A model representing a verification code for a user's email address.

    :param id: The unique identifier for the verification code.
    :type id: str
    :param email: The email address associated with the verification code.
    :type email: str
    :param verification_code: The verification code.
    :type verification_code: str
    :param created_at: The date and time the verification code was created.
    :type created_at: datetime
    :param expires_at: The date and time the verification code expires.
    :type expires_at: datetime
    :param updated_at: The date and time the verification code was last updated.
    :type updated_at: datetime
    :param is_expired: Whether or not the verification code has expired.
    :type is_expired: bool
    """

    __tablename__ = "verification_codes"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
        doc="The unique identifier for the verification code.",
    )
    email: Mapped[str] = mapped_column(
        String,
        nullable=False,
        doc="The email address associated with the verification code.",
    )
    verification_code: Mapped[str] = mapped_column(
        String,
        unique=True,
        index=True,
        nullable=True,
        doc="The verification code.",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        doc="The date and time the verification code was created.",
    )
    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        doc="The date and time the verification code expires.",
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        doc="The date and time the verification code was last updated.",
    )
    is_expired: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        doc="Whether or not the verification code has expired.",
    )

    @staticmethod
    def generate_verification_code() -> str:
        """
        Generate a random 6-digit verification code.

        :return: The generated verification code.
        :rtype: str
        """
        return secrets.token_hex(6)

    @staticmethod
    async def add_verification_code(session: AsyncSession, email: str, code: str):
        """
        Add a verification code to the database.

        :param session: The database session.
        :type session: AsyncSession
        :param email: The email address associated with the verification code.
        :type email: str
        :param code: The verification code.
        :type code: str
        """
        verification_code = VerificationCode(
            email=email,
            verification_code=code,
            expires_at=datetime.utcnow() + timedelta(minutes=10),
        )
        session.add(verification_code)
        await session.commit()

    @staticmethod
    async def mark_as_expired(session: AsyncSession, email: str, code: str):
        """
        Mark a verification code as expired.

        :param session: The database session.
        :type session: AsyncSession
        :param email: The email address associated with the verification code.
        :type email: str
        :param code: The verification code.
        :type code: str
        """
        result = await session.execute(
            select(VerificationCode).filter_by(email=email, verification_code=code),
        )
        verification_code = result.scalar_one_or_none()
        if verification_code:
            verification_code.is_expired = True
            await session.commit()

    @staticmethod
    def send_verification_code(email: str, name: str, code: str):
        """
        Send a verification code to the user's email address.

        :param email: The user's email address.
        :type email: str
        :param name: The user's name.
        :type name: str
        :param code: The verification code.
        :type code: str
        """
        email_service = EmailService()
        email_service.send_templated_email(
            to_email=email,
            template_name="Verification-Email",
            template_data={"name": name, "verification_code": code},
        )

    @staticmethod
    async def is_code_valid(session: AsyncSession, email: str, code: str) -> bool:
        """
        Check if a verification code is valid.

        :param session: The database session.
        :type session: AsyncSession
        :param email: The email address associated with the verification code.
        :type email: str
        :param code: The verification code.
        :type code: str
        :return: Whether or not the verification code is valid.
        :rtype: bool
        """
        verification_code = await session.execute(
            select(VerificationCode).filter(
                and_(
                    VerificationCode.email == email,
                    VerificationCode.verification_code == code,
                    VerificationCode.is_expired == false(),
                    VerificationCode.expires_at >= datetime.utcnow(),
                ),
            ),
        )
        result = verification_code.scalar_one_or_none()
        if result:
            await VerificationCode.mark_as_expired(session, email, code)
        return result is not None
