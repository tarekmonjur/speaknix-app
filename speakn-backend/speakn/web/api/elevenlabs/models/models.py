import json
from typing import Dict

import httpx
from fastapi import APIRouter, Depends, HTTPException, status

from speakn.settings import settings
from speakn.web.api.dependancies import (
    CombinedDependencies,
    CustomJSONEncoder,
    get_combined_dependencies,
)
from speakn.web.api.elevenlabs.helpers import headers_with_key
from speakn.web.api.elevenlabs.models.helpers import get_models_based_user_subscription
from speakn.web.api.elevenlabs.utils.utils import get_base_url, handle_httpx_error
from speakn.web.api.schemas import ResponseModel
from speakn.web.utils import retrieve_cached_data

router = APIRouter(
    prefix="/elevenlabs",
    tags=["ElevenLabs models"],
)

xi_api_key = settings.xi_api_key


def construct_headers() -> Dict[str, str]:
    """
    Construct headers for the API request.

    :return: Dictionary containing the necessary headers.
    :rtype: dict

    Usage:
    ::

        # Example usage of construct_headers
        headers = construct_headers()
    """
    return {"Accept": "application/json", "xi-api-key": xi_api_key}


@router.get("/v1/models", response_model=ResponseModel)
async def get_elven_models(
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Endpoint to retrieve a list of available Elven models.

    :param dependancies: The dependencies object.
    :type dependancies: CombinedDependencies
    :return: ResponseModel containing a list of available Elven models.
    :rtype: ResponseModel
    :raises HTTPException: If the HTTP request fails or no valid response
                           is received.
    :raises HTTPError: If the HTTP request fails.
    """
    response = None
    cached_data = await retrieve_cached_data(
        redis=dependancies.redis,
        cache_key="models",
    )
    if cached_data:
        return ResponseModel(
            status=status.HTTP_200_OK,
            data={"models": cached_data},
            message="Models retrieved successfully",
            success=True,
        )
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{get_base_url()}/models",
                headers=headers_with_key,
            )
            if response.status_code != status.HTTP_200_OK:
                detail = response.json().get("detail", "Unknown error")
                raise httpx.HTTPError(f"Error: {detail}")
    except (httpx.HTTPError, Exception) as err:
        handle_httpx_error(err, response)

    if response is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve a valid response.",
        )

    models = await get_models_based_user_subscription(
        dependancies=dependancies,
        models=response.json(),
    )
    await dependancies.redis.set(
        "models",
        json.dumps(models, cls=CustomJSONEncoder),
        ex=60 * 60,
    )

    return ResponseModel(
        status=response.status_code,
        data={"models": models},
        message="Models retrieved successfully",
        success=True,
    )
