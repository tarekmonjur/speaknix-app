import random
import tempfile

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from fastapi.responses import FileResponse

from speakn.settings import settings
from speakn.web.api.dependancies import CombinedDependencies, get_combined_dependencies
from speakn.web.api.elevenlabs.helpers import cleanup_file, headers_with_key
from speakn.web.api.elevenlabs.utils.utils import get_base_url, handle_httpx_error
from speakn.web.api.elevenlabs.voices.voices import fetch_voice_data
from speakn.web.api.schemas import ResponseModel

xi_api_key = settings.xi_api_key

router = APIRouter(
    prefix="/elevenlabs",
    tags=["ElevenLabs samples"],
)


@router.get(
    "/v1/voices/{voice_id}/samples/audio",
    responses={
        200: {
            "description": "Audio file returned successfully.",
            "content": {"audio/mpeg": {}},
        },
        400: {"description": "Invalid request payload."},
        500: {"description": "Internal server error or text-to-speech request failed."},
    },
)
async def get_sample_audio(
    voice_id: str,
    background_tasks: BackgroundTasks,
    dependencies: CombinedDependencies = Depends(get_combined_dependencies),
) -> FileResponse:
    """
    Retrieve sample audio for a given voice id.

    :param voice_id: The ID of the voice.
    :type voice_id: str
    :param background_tasks: Background tasks to run.
    :type background_tasks: BackgroundTasks
    :param dependencies: The dependencies to inject.
    :type dependencies: CombinedDependencies
    :return: FileResponse containing the file.
    :rtype: FileResponse
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    voice = await fetch_voice_data(dependancies=dependencies, voice_id=voice_id)
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{get_base_url()}/voices/{voice_id}/samples/{random.choice(voice['samples'])['sample_id']}/audio",  # noqa: E501, WPS237, WPS221, S311
                headers={"Accept": "audio/*", "xi-api-key": xi_api_key},
            )
            if response.status_code != status.HTTP_200_OK:
                raise httpx.HTTPError(
                    f"Error: {response.json().get('detail', 'Unknown error')}",  # noqa: WPS237, E501
                )
    except (httpx.HTTPError, Exception) as err:
        handle_httpx_error(err, response)

    if response is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve a valid response.",
        )

    temp_file = tempfile.NamedTemporaryFile(delete=False)
    temp_file.write(response.content)
    temp_file.close()

    background_tasks.add_task(cleanup_file, temp_file.name)

    return FileResponse(
        path=temp_file.name,
        media_type="audio/mpeg",
        headers={
            "Content-Disposition": f"attachment; filename={temp_file.name}",
        },
    )


@router.delete(
    "/v1/voices/{voice_id}/samples/{sample_id}",
    response_model=ResponseModel,
)
async def delete_sample(voice_id: str, sample_id: str) -> ResponseModel:
    """
    Delete a sample for a given voice and sample ID.

    :param voice_id: The ID of the voice.
    :type voice_id: str
    :param sample_id: The ID of the sample.
    :type sample_id: str
    :return: ResponseModel confirming the deletion.
    :rtype: ResponseModel
    :raises HTTPException: If the HTTP request fails or if a valid
                           response is not retrieved.
    :raises HTTPError: If the HTTP request fails.
    """
    url = f"{get_base_url()}/voices/{voice_id}/samples/{sample_id}"
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.delete(url, headers=headers_with_key)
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
    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="Sample deleted successfully.",
    )
