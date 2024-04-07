import json
from datetime import datetime
from typing import Dict, Optional, cast

from pydantic import BaseModel, validator

from speakn.db.models.voices import Voice


class VoiceModel(BaseModel):
    """
    Model representing voice data.

    :param voice_id: The identifier for the voice.
    :type voice_id: str
    :param user_id: The identifier for the user associated with the voice.
    :type user_id: Optional[str]
    :param name: The name of the voice.
    :type name: str
    :param description: A description of the voice.
    :type description: Optional[str]
    :param labels: A dictionary containing labels associated with the voice.
    :type labels: Optional[Dict[str, str]]
    :param created_at: The timestamp indicating when the voice was created.
    :type created_at: datetime
    :param is_common: A boolean flag indicating if the voice is common.
    :type is_common: bool
    """

    voice_id: str
    user_id: Optional[str] = None
    name: str
    description: Optional[str] = None
    labels: Optional[Dict[str, str]] = None
    created_at: datetime
    is_common: bool
    preview_url: Optional[str] = None

    @validator("labels", pre=True, always=True)
    def parse_labels(
        cls,  # noqa: N805
        value: Optional[str],
    ) -> Optional[Dict[str, str]]:
        """
        Pre-validator to parse the 'labels' field as JSON.

        :param value: The value of the 'labels' field.
        :type value: Optional[str]
        :return: If successful, returns the parsed JSON dictionary;
                 otherwise, returns None.
        :rtype: Optional[Dict[str, str]]
        """
        if isinstance(value, str):
            try:
                return json.loads(value)
            except json.JSONDecodeError:
                return None
        return value

    @validator("labels", always=True)
    def validate_labels(
        cls,  # noqa: N805
        value: Optional[Dict[str, str]],
    ) -> Optional[Dict[str, str]]:  # noqa: N805
        """
        Validator to ensure the 'labels' field is either None or a valid dictionary.

        :param value: The value of the 'labels' field.
        :type value: Optional[Dict[str, str]]
        :return: The validated 'labels' dictionary or None.
        :rtype: Optional[Dict[str, str]]
        :raises ValueError: If the 'labels' field is not a valid dictionary.
        """
        if value is not None and not isinstance(value, dict):
            raise ValueError("Input should be a valid dictionary")
        return value

    @classmethod
    def from_base(cls, base_instance: "Voice") -> "VoiceModel":
        """
        Creates a VoiceModel instance from a Base instance.

        :param base_instance: The Base instance from which to create the VoiceModel.
        :type base_instance: Base
        :return: The created VoiceModel instance.
        :rtype: VoiceModel
        """
        labels = cast(str, base_instance.labels)
        return cls(
            voice_id=str(base_instance.voice_id),
            user_id=str(base_instance.user_id) if base_instance.user_id else None,
            name=str(base_instance.name),
            description=str(base_instance.description)
            if base_instance.description
            else None,
            labels=json.loads(labels) if labels else None,
            created_at=datetime.fromisoformat(str(base_instance.created_at)),
            is_common=bool(base_instance.is_common),
            preview_url=str(base_instance.preview_url)
            if base_instance.preview_url
            else None,
        )


class VoiceData(BaseModel):
    """
    Model representing voice data.

    :param name: The name of the voice.
    :type name: str
    :param labels: Labels associated with the voice.
    :type labels: str
    :param description: Description about the voice.
    :type description: str
    :param files: List of files associated with the voice.
    :type files: List[UploadFile]
    """

    name: str
    description: Optional[str] = None
    labels: Optional[str] = None
