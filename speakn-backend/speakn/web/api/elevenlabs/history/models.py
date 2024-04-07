from datetime import datetime

from pydantic import BaseModel

from speakn.db.models.history import History
from speakn.static.crypto_helpers import decrypt_content
from speakn.web.api.elevenlabs.voices.models import VoiceModel


class HistoryModel(BaseModel):
    """
    Model representing a history item.

    :ivar str history_item_id: The unique identifier of the history item.
    :ivar str user_id: The identifier of the user who created the history item.
    :ivar str voice_id: The identifier of the voice associated with the history item.
    :ivar str content: The content of the history item.
    :ivar str model_id: The model ID used for the history item.
    :ivar str request_id: The request ID of the history item.
    :ivar datetime created_at: The timestamp indicating when the history
                               item was created.
    :ivar VoiceModel voice: The associated voice details.

    :cvar bool from_attributes: Enable automatic attribute-based
                                initialization.

    ``HistoryModel`` provides a representation of a history item.
    It is used to store information related to historical actions or requests.

    Usage:
    ::

        history = HistoryModel(
            history_item_id="12345",
            user_id="user123",
            voice_id="voice789",
            content="This is a history item.",
            model_id="model567",
            request_id="request123",
            created_at=datetime.now(),
            voice=VoiceModel(...)
        )

    .. note::
        The `from_attributes` attribute allows for automatic
        attribute-based initialization when enabled.

    :param base_instance: The Base instance from which to create the HistoryModel.
    :type base_instance: Base
    :param voice_model: An optional pre-constructed VoiceModel instance.
    :type voice_model: VoiceModel, optional

    :returns: The created HistoryModel instance.
    :rtype: HistoryModel
    """

    history_item_id: str
    user_id: str
    voice_id: str
    content: str
    eleven_model_id: str
    request_id: str
    created_at: datetime
    voice: VoiceModel

    class Config:
        from_attributes = True
        model_config = {"protected_namespaces": ()}

    @classmethod
    def from_base(cls, base_instance: "History") -> "HistoryModel":
        """
        Create a HistoryModel instance from a Base instance.

        :param base_instance: The Base instance from which to create the HistoryModel.
        :type base_instance: Base

        :return: The created HistoryModel instance.
        :rtype: HistoryModel

        Usage:
        ::

            # Example usage of from_base
            base_instance = History(...)  # Create a History Base instance
            history_model = HistoryModel.from_base(base_instance, voice_model)
            print(history_model.history_item_id)
        """
        return cls(
            history_item_id=str(base_instance.history_item_id),
            user_id=str(base_instance.user_id),
            voice_id=str(base_instance.voice_id),
            content=decrypt_content(base_instance.content_hash),
            eleven_model_id=str(base_instance.model_id),
            request_id=str(base_instance.request_id),
            created_at=datetime.fromisoformat(str(base_instance.created_at)),
            voice=VoiceModel.from_base(base_instance.voice),
        )
