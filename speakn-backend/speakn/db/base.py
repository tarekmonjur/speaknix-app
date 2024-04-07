from sqlalchemy.orm import DeclarativeBase

from speakn.db.meta import meta


class Base(DeclarativeBase):
    """Base for all models."""

    metadata = meta
