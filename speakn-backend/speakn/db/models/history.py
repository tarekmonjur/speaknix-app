from datetime import datetime
from typing import cast

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship

from speakn.db.base import Base
from speakn.static.crypto_helpers import decrypt_content, encrypt_content


class History(Base):
    """
    History model representing the history of text-to-speech conversions.

    :param Base: Base class from SQLAlchemy for ORM capabilities.
    :type Base: sqlalchemy.ext.declarative.api.DeclarativeBase
    :ivar history_item_id: The primary key of the history item, with a
                           changed name to history_item_id.
    :vartype history_item_id: sqlalchemy.Column
    :ivar user_id: The identifier of the user who created the speech.
    :vartype user_id: sqlalchemy.Column
    :ivar voice_id: The identifier of the voice used in the conversion.
    :vartype voice_id: sqlalchemy.Column
    :ivar content_hash: The hash of the content used for the speech, managed
                        by property methods.
    :vartype content_hash: str
    :ivar created_at: The timestamp indicating when the conversion was requested.
    :vartype created_at: sqlalchemy.Column
    :ivar model_id: The model ID used by ElevenLabs.
    :vartype model_id: sqlalchemy.Column
    :ivar request_id: The request ID of the conversion.
    :vartype request_id: sqlalchemy.Column
    :ivar user: A relationship pointing to the associated User model.
    :vartype user: sqlalchemy.orm.relationship
    :ivar voice: A relationship pointing to the associated Voice model.
    :vartype voice: sqlalchemy.orm.relationship
    :raises _ErrorName_: _description_
    """

    __tablename__ = "history"

    history_item_id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    voice_id = Column(String, ForeignKey("voices.voice_id"), nullable=False)
    _content_hash = Column("content_hash", String, nullable=False)
    model_id = Column(String)
    request_id = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    @property
    def content_hash(self) -> str:
        """
        Retrieve the decrypted content hash.

        :return: The decrypted content hash.
        :rtype: str
        """
        return cast(str, self._content_hash)

    @content_hash.setter
    def content_hash(self, plain_content: str) -> None:
        """
        Encrypt the given content and set it as the content hash.

        :param plain_content: The unencrypted content hash to be encrypted and set.
        :type plain_content: str
        """
        encrypted_content = encrypt_content(plain_content)
        self._content_hash = cast(Column, encrypted_content)  # type: ignore # noqa: WPS601, E501

    def to_dict(self) -> dict:
        """
        Convert the model instance to a dictionary.

        This method is useful for serializing the model instance's data to a
        dictionary format, which can be used for various purposes such as
        conversion to a JSON object, inspection, or debugging.

        :return: A dictionary representation of the model instance.
        :rtype: dict

        The resulting dictionary will have keys corresponding to the model
        instance's attributes, and values corresponding to their current values.
        Relationships will be represented as the identifier of the related
        model instance.
        """
        return {
            "history_item_id": self.history_item_id,
            "user_id": self.user_id,
            "voice_id": self.voice_id,
            "content": decrypt_content(self.content_hash),
            "model_id": self.model_id,
            "request_id": self.request_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    user = relationship(
        "User",
        back_populates="history",
    )
    voice = relationship("Voice", back_populates="histories")
