import asyncio
from typing import Awaitable, Callable

import firebase_admin
import httpx
from fastapi import FastAPI, HTTPException, status
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from speakn.db.meta import meta
from speakn.db.models import load_all_models
from speakn.services.redis.lifetime import init_redis, shutdown_redis
from speakn.settings import settings


def _setup_db(app: FastAPI) -> None:  # pragma: no cover
    """
    Creates connection to the database.

    This function creates SQLAlchemy engine instance,
    session_factory for creating sessions
    and stores them in the application's state property.

    :param app: fastAPI application.
    """
    pool_size = 20
    max_overflow = 40
    engine = create_async_engine(
        str(settings.db_url),
        echo=settings.db_echo,
        pool_size=pool_size,
        max_overflow=max_overflow,
    )
    session_factory = async_sessionmaker(
        engine,
        expire_on_commit=False,
    )
    app.state.db_engine = engine
    app.state.db_session_factory = session_factory


async def _create_tables() -> None:  # pragma: no cover
    """Populates tables in the database."""
    load_all_models()
    engine = create_async_engine(str(settings.db_url))
    async with engine.begin() as connection:
        await connection.run_sync(meta.create_all)
    await engine.dispose()


async def _fetch_firebase_credentials(url):
    """
    Fetches Firebase credentials from the given URL using httpx.

    :param url: The URL to fetch the credentials from.
    :type url: str
    :return: The Firebase credentials as a JSON object.
    :rtype: dict
    :raises: httpx.HTTPStatusError: If the response status code is not 200.
    :raises HTTPError: If the HTTP request fails.
    """
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        if response.status_code == status.HTTP_200_OK:
            return response.json()
        detail = response.json().get("detail", "Unknown error")
        raise httpx.HTTPError(f"Error: {detail}")


async def _initialize_firebase(cred_data):
    """
    Initializes the Firebase app with the provided credentials.

    :param cred_data: The Firebase credentials data.
    """
    # cred = firebase_admin.credentials.Certificate(cred_data)
    cred = firebase_admin.credentials.Certificate('./firebaseServiceAccount.json')
    firebase_admin.initialize_app(cred)


async def _retry_operation(operation, max_retries, backoff_factor, initial_delay):
    """
    Retry an async operation a maximum number of times with exponential backoff.

    :param operation: The async operation to retry.
    :type operation: coroutine function
    :param max_retries: The maximum number of times to retry the operation.
    :type max_retries: int
    :param backoff_factor: The factor by which to increase the delay between retries.
    :type backoff_factor: float
    :param initial_delay: The initial delay before the first retry, in seconds.
    :type initial_delay: float
    :return: The result of the operation.
    :raises Exception: if the operation fails after the maximum number of retries.
    """
    for retry in range(max_retries):
        try:
            return await operation()
        except Exception:
            if retry == max_retries - 1:
                raise
            wait_time = initial_delay * (backoff_factor**retry)
            await asyncio.sleep(wait_time)


async def _fetch_and_init_firebase(app: FastAPI) -> None:
    """
    Fetches and initializes Firebase credentials for the FastAPI application.

    :param app: The FastAPI application.
    :type app: FastAPI
    :raises HTTPException: If there is an error fetching or
                           initializing Firebase credentials.
    """
    firebase_credentials_url = settings.firebase_credentials_url

    max_retries = 3
    backoff_factor = 2.0
    initial_delay = 1.0

    try:
        credentials = await _retry_operation(
            lambda: _fetch_firebase_credentials(firebase_credentials_url),
            max_retries,
            backoff_factor,
            initial_delay,
        )

        if credentials:
            await _initialize_firebase(credentials)
            app.state.firebase_admin = firebase_admin

    except httpx.HTTPStatusError as err:
        raise HTTPException(
            status_code=err.response.status_code,
            detail="Failed to fetch Firebase credentials",
        )

    if getattr(app.state, "firebase_admin", None) is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Firebase Initialization Failed",
        )


def register_startup_event(
    app: FastAPI,
) -> Callable[[], Awaitable[None]]:  # pragma: no cover
    """
    Actions to run on application startup.

    This function uses fastAPI app to store data
    in the state, such as db_engine.

    :param app: the fastAPI application.
    :return: function that actually performs actions.
    """

    @app.on_event("startup")
    async def _startup() -> None:  # noqa: WPS430
        app.middleware_stack = None
        _setup_db(app)
        init_redis(app)
        await _fetch_and_init_firebase(app)
        await _create_tables()
        app.middleware_stack = app.build_middleware_stack()
        pass  # noqa: WPS420

    return _startup


def register_shutdown_event(
    app: FastAPI,
) -> Callable[[], Awaitable[None]]:  # pragma: no cover
    """
    Actions to run on application's shutdown.

    :param app: fastAPI application.
    :return: function that actually performs actions.
    """

    @app.on_event("shutdown")
    async def _shutdown() -> None:  # noqa: WPS430
        await app.state.db_engine.dispose()
        await shutdown_redis(app)
        pass  # noqa: WPS420

    return _shutdown
