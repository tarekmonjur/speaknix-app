import enum
from pathlib import Path
from tempfile import gettempdir
from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict
from yarl import URL

TEMP_DIR = Path(gettempdir())


class LogLevel(str, enum.Enum):  # noqa: WPS600
    """Possible log levels."""

    NOTSET = "NOTSET"
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    FATAL = "FATAL"


class Settings(BaseSettings):
    """
    Application settings.

    These parameters can be configured
    with environment variables.
    """

    host: str
    port: int
    # quantity of workers for uvicorn
    workers_count: int = 1
    # Enable uvicorn reloading
    reload: bool = False

    domain: str

    # Current environment
    environment: str = "dev"

    log_level: LogLevel = LogLevel.INFO

    # Variables for the database
    db_host: str
    db_port: int
    db_user: str
    db_pass: str
    db_base: str
    db_echo: bool = False

    # Variables for Redis
    redis_host: str
    redis_port: int
    redis_user: Optional[str] = None
    redis_pass: Optional[str] = None
    redis_base: Optional[int] = None

    @property
    def db_url(self) -> URL:
        """
        Assemble database URL from settings.

        :return: database URL.
        """
        return URL.build(
            scheme="postgresql+asyncpg",
            host=self.db_host,
            port=self.db_port,
            user=self.db_user,
            password=self.db_pass,
            path=f"/{self.db_base}",
        )

    @property
    def redis_url(self) -> URL:
        """
        Assemble REDIS URL from settings.

        :return: redis URL.
        """
        path = ""
        if self.redis_base is not None:
            path = f"/{self.redis_base}"
        return URL.build(
            scheme="redis",
            host=self.redis_host,
            port=self.redis_port,
            user=self.redis_user,
            password=self.redis_pass,
            path=path,
        )

    # JWT
    secret_key: str
    encryption_key: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 40  # noqa: WPS432
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 42  # noqa: WPS432
    RESET_CODE_EXPIRE_MINUTES: int = 30

    # API KEYS
    xi_api_key: str
    stripe_secret_key: str
    stripe_signing_secret: str
    openai_api_key: str

    firebase_credentials_url: str

    # AWS SES
    AWS_SES_REGION: str
    AWS_ACCESS_KEY: str
    AWS_SECRET_KEY: str
    AWS_SES_VERIFIED_MAIL: str

    def get_stripe_secret_key(self) -> str:
        """
        Get the stripe secret key based on the env.

        :return: Stripe Secret key.
        """
        return self.stripe_secret_key

    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="SPEAKN_",
        env_file_encoding="utf-8",
    )


settings = Settings()  # type: ignore
