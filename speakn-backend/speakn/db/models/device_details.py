import uuid
from datetime import datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import Column, DateTime, ForeignKey, String, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import relationship

from speakn.db.base import Base

ID_LENGTH = 36


class DeviceData(Base):
    """
    Device Data model for the users.

    :param id: Unique identifier for the device data.
    :type id: String
    :param last_logged_in_device_uuid: UUID of the last logged in device.
    :type last_logged_in_device_uuid: String
    :param device_model: Device model of the user.
    :type device_model: String
    :param device_os: Device OS of the user.
    :type device_os: String
    :param device_os_version: Device OS version of the user.
    :type device_os_version: String
    :param device_manufacturer: Device manufacturer of the user.
    :type device_manufacturer: String
    :param device_uuid: Device UUID of the user.
    :type device_uuid: String
    :param device_fcm_token: Device FCM token of the user.
    :type device_fcm_token: String
    :param created_at: Date when the user was created.
    :type created_at: DateTime
    :param updated_at: Date when the user was last updated.
    :type updated_at: DateTime
    """

    __tablename__ = "device_data"

    id = Column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    user_id = Column(String(ID_LENGTH), ForeignKey("users.id"), nullable=False)
    device_os = Column(String, nullable=True)
    device_os_version = Column(String, nullable=True)
    device_manufacturer = Column(String, nullable=True)
    device_uuid = Column(String, nullable=True)
    device_fcm_token = Column(String, nullable=True)
    device_model = Column(String, nullable=True)
    last_logged_in_device_uuid = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Establishing the one-to-one relationship with the User model
    user = relationship("User", back_populates="device_data")


async def update_device_data(
    db: AsyncSession,
    device_id: str,
    updated_data: dict[str, Any],
) -> DeviceData:
    """
    Update the DeviceData record in the database.

    :param db: Database session.
    :type db: AsyncSession
    :param device_id: Unique identifier of the DeviceData record to be updated.
    :type device_id: str
    :param updated_data: Dictionary containing the updated field values.
    :type updated_data: dict
    :return: The updated DeviceData object.
    :rtype: DeviceData
    :raises HTTPException: If the DeviceData record is not found.
    """
    await db.execute(
        update(DeviceData).where(DeviceData.id == device_id).values(**updated_data),
    )
    result = await db.execute(
        select(DeviceData).where(DeviceData.id == device_id),
    )

    updated_device_data = result.scalars().first()

    if not updated_device_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="DeviceData not found",
        )

    return updated_device_data
