from importlib import metadata

from fastapi import FastAPI, Request
from fastapi.exceptions import HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, UJSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded

from speakn.services.payments.exceptions import (
    StripeCreationError,
    StripeDeletionError,
    StripeError,
    StripeRetrievalError,
    StripeUpdateError,
)
from speakn.web.api.router import api_router
from speakn.web.api.schemas import ErrorModel, ResponseModel
from speakn.web.lifetime import register_shutdown_event, register_startup_event


def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """
    Custom exception handler for handling HTTP exceptions.

    :param request: The incoming request that caused the exception.
    :param exc: The raised HTTP exception.
    :return: JSONResponse containing error details.
    """
    return JSONResponse(
        status_code=exc.status_code,
        content=ResponseModel(
            status=exc.status_code,
            success=False,
            data=None,
            message="Error occurred",
            error=str(exc.detail),
        ).model_dump(),
    )


async def handle_stripe_error(request: Request, exc: StripeError) -> JSONResponse:
    """
    Handles all Stripe-related exceptions and returns a formatted JSON response.

    :param request: The request object.
    :type request: Request
    :param exc: The exception object, an instance of `StripeError` or its subclasses.
    :type exc: StripeError
    :return: A JSON response containing the error details.
    :rtype: JSONResponse
    """
    error_type = ""
    status_code = exc.status_code
    if isinstance(exc, StripeCreationError):
        error_type = "StripeCreationError"
    elif isinstance(exc, StripeRetrievalError):
        error_type = "StripeRetrievalError"
    elif isinstance(exc, StripeUpdateError):
        error_type = "StripeUpdateError"
    elif isinstance(exc, StripeDeletionError):
        error_type = "StripeDeletionError"
    else:
        error_type = "StripeError"

    error_response = ErrorModel(
        status=status_code,
        success=False,
        error=exc.error,
        error_type=error_type,
    )
    return JSONResponse(status_code=status_code, content=error_response.model_dump())


async def ratelimit_exception_handler(
    request: Request,
    exc: HTTPException,
) -> JSONResponse:
    """
    Handle rate limit exceeded exceptions.

    :param request: The incoming request.
    :type request: Request
    :param exc: The raised HTTPException.
    :type exc: HTTPException
    :return: A JSON response with the appropriate error message.
    :rtype: JSONResponse
    """
    return JSONResponse(
        status_code=exc.status_code,
        content=ResponseModel(
            status=exc.status_code,
            success=False,
            data=None,
            message="Rate limit exceeded",
            error=str(exc.detail),
        ).model_dump(),
    )


def get_app() -> FastAPI:
    """
    Get FastAPI application.

    This is the main constructor of an application.

    :return: application.
    """
    app = FastAPI(
        title="speakn",
        version=metadata.version("speakn"),
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        default_response_class=UJSONResponse,
    )

    origins = ["http://localhost:3000", "https://www.speaknix.com"]

    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,  # Allows requests from the origins defined above
        allow_credentials=True,  # Allows cookies to be sent and received
        allow_methods=["*"],  # Allows all HTTP methods
        allow_headers=["*"],  # Allows all headers
        expose_headers=[
            "X-History-Item-Id",
            "X-History-Created-At",
            "X-Characters-Consumed",
            "X-Voice-Name",
        ],
    )

    app.exception_handler(HTTPException)(http_exception_handler)
    app.exception_handler(StripeError)(handle_stripe_error)

    app.state.limiter = Limiter
    app.exception_handler(RateLimitExceeded)(ratelimit_exception_handler)

    # Adds startup and shutdown events.
    register_startup_event(app)
    register_shutdown_event(app)

    # Main router for the API.
    app.include_router(router=api_router, prefix="/api")

    return app
