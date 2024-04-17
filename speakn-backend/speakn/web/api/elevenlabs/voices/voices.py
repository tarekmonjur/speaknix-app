import json
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from pydantic import BaseModel

from speakn.db.crud import voice
from speakn.db.utils import object_as_dict
from speakn.settings import settings
from speakn.web.api.dependancies import (
    CombinedDependencies,
    CustomJSONEncoder,
    get_combined_dependencies,
    verify_and_return_token,
)
from speakn.web.api.elevenlabs.helpers import headers_with_key
from speakn.web.api.elevenlabs.utils.utils import get_base_url, handle_httpx_error
from speakn.web.api.elevenlabs.voices.helpers import (
    format_files_for_upload,
    post_voice_data,
    process_response,
    store_voice_in_db,
)
from speakn.web.api.exceptions import UnauthorisedRoute
from speakn.web.api.schemas import ResponseModel
from speakn.web.utils import retrieve_cached_data

router = APIRouter(
    prefix="/elevenlabs",
    tags=["ElevenLabs voices"],
)

xi_api_key = settings.xi_api_key


class VoiceEditData(BaseModel):
    """
    Data model for editing a voice.

    :param voice_id: The ID of the voice to edit.
    :type voice_id: str
    :param name: The new name for the voice.
    :type name: str
    :param description: The new description for the voice (optional).
    :type description: str, optional
    :param labels: The new labels for the voice (optional).
    :type labels: str, optional
    :param files: The new files for the voice.
    :type files: List[UploadFile]
    """

    voice_id: str
    name: str
    description: Optional[str] = None
    labels: Optional[str] = None
    files: List[UploadFile]


@router.get("/v1/voices", response_model=ResponseModel)
async def get_voices(
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
    page: int = Query(1, alias="page"),
    per_page: int = Query(10, alias="per_page"),
    is_user: bool = Query(False),
) -> ResponseModel:
    """
    Retrieve a list of voices from the database or cache.

    :param dependancies: The dependencies needed for the function.
    :type dependancies: CombinedDependencies
    :param page: The page number to retrieve.
    :type page: int
    :param per_page: The number of items per page.
    :type per_page: int
    :param is_user: Whether to retrieve only the user's voices.
    :type is_user: bool
    :return: The response model containing the retrieved voices.
    :rtype: ResponseModel
    """

    # project_root=project_root = Path(__file__).resolve().parent.parent.parent.parent.parent
    # print(project_root/"mock/voice.json")

    # with open(project_root/"../mock/voice.json", "r") as json_file:
    # # Load the JSON data
    #     json_array = json.load(json_file)

    # for json_data in json_array:
    #     print(json_data)
    #     created_voice = await store_voice_in_db(
    #         dependancies.db,
    #         json_data['voice_id'],
    #         json_data,
    #         dependancies.payload["user"].id,
    #     )

    user_id = dependancies.payload["user"].id
    cache_key = f"voices-{user_id}-{page}-{per_page}"
    voices = await retrieve_cached_data(
        redis=dependancies.redis,
        cache_key=cache_key,
    )
    if voices and voices["voices"]:
        return ResponseModel(
            status=status.HTTP_200_OK,
            data={"count": len(voices["voices"]), "voices": voices["voices"]},
            message="Models retrieved successfully",
            success=True,
        )

    voices = await voice.get_voices_from_db(
        db=dependancies.db,
        user_id=dependancies.payload["user"].id,
        page=page,
        per_page=per_page,
        is_user=is_user,
    )

    # try:  # noqa: E800
    #     async with httpx.AsyncClient() as client:  # noqa: E800
    #         response = await client.get(  # noqa: E800
    #             f"{get_base_url()}/voices",  # noqa: E800
    #             headers=headers_with_key,  # noqa: E800
    #         )  # noqa: E800
    #         if response.status_code != status.HTTP_200_OK: # noqa: E800
    # detail = response.json().get("detail", "Unknown error") # noqa: E800
    # raise httpx.HTTPError(f"Error: {detail}")  # noqa: E800
    # except (httpx.HTTPError, Exception) as err:  # noqa: E800
    #     handle_httpx_error(err, response)  # noqa: E800

    # if response is None:  # noqa: E800
    #     raise HTTPException(  # noqa: E800
    #         status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,  # noqa: E800
    #         detail="Failed to retrieve a valid response.",  # noqa: E800
    #     )  # noqa: E800

    # print(response.json())  # noqa: E800

    await dependancies.redis.set(
        cache_key,
        json.dumps(voices, cls=CustomJSONEncoder),
        ex=60 * 60,
    )

    return ResponseModel(
        status=status.HTTP_200_OK,
        data={"count": len(voices["voices"]), "voices": voices["voices"]},
        message="Voices retrieved successfully",
        pagination=voices["pagination"],
        success=True,
    )


async def fetch_voice_data(
    dependancies: CombinedDependencies,
    voice_id: str,
) -> Dict[str, Any]:
    """
    Fetches voice data from the API.

    :param dependancies: The dependencies needed for the function.
    :type dependancies: CombinedDependencies
    :param voice_id: The ID of the voice to fetch.
    :type voice_id: str
    :return: The response from the API.
    :rtype: Optional[httpx.Response]
    :raises HTTPException: If a valid response is not retrieved.
    :raises HTTPError: If a valid response is not retrieved.
    """
    response = None
    await voice.get_voice_by_id(
        db=dependancies.db,
        user_id=dependancies.payload["user"].id,
        voice_id=voice_id,
    )

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{get_base_url()}/voices/{voice_id}",
                headers=headers_with_key,
            )
            if response.status_code != status.HTTP_200_OK:
                detail = response.json().get("detail", "Unknown error")
                raise httpx.HTTPError(f"Error: {detail}")
    except (httpx.HTTPError, Exception) as err:
        handle_httpx_error(err, response)
    if not response:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve a valid response.",
        )
    return response.json()


@router.get("/v1/voices/{voice_id}", response_model=ResponseModel)
async def get_voice(
    voice_id: str,
    dependencies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Retrieve information about a specific voice.

    This endpoint allows you to retrieve details about a specific voice identified
    by its unique 'voice_id'.

    :param voice_id: The unique identifier of the voice to retrieve.
    :param dependencies: Dependency injection for database and authentication.
    :return: A ResponseModel containing voice data.
    """
    voice_data = await fetch_voice_data(voice_id=voice_id, dependancies=dependencies)

    return ResponseModel(
        status=status.HTTP_200_OK,
        data=voice_data,
        message="Voice retrieved successfully",
        success=True,
    )


@router.get("/v1/voices/settings/default", response_model=ResponseModel)
async def get_default_voice_settings(
    payload: Dict[str, Any] = Depends(verify_and_return_token),
) -> ResponseModel:
    """
    Retrieve default voice settings.

    :param payload: Verified token payload.
    :return: ResponseModel containing default voice settings.
    :raises HTTPException: If the request to fetch voice settings fails.
    :raises HTTPError: If the request to fetch voice settings fails.
    """
    url = f"{get_base_url()}/voices/settings/default"
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers_with_key)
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
        status=response.status_code,
        data=response.json(),
        message="Default voice settings retrieved successfully",
        success=True,
    )


@router.get("/v1/voices/{voice_id}/settings", response_model=ResponseModel)
async def get_voice_settings(
    voice_id: str,
    payload: Dict[str, Any] = Depends(verify_and_return_token),
) -> ResponseModel:
    """
    Retrieve specific voice settings.

    :param voice_id: ID of the voice to fetch settings for.
    :param payload: Verified token payload.
    :return: ResponseModel containing voice settings.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    url = f"{get_base_url()}/voices/{voice_id}/settings"
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers_with_key)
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
        status=response.status_code,
        data=response.json(),
        message="Voice settings retrieved successfully",
        success=True,
    )


@router.post("/v1/voices/{voice_id}/settings/edit", response_model=ResponseModel)
async def edit_voice_settings(
    voice_id: str,
    stability: float,
    similarity_boost: float,
    payload: Dict[str, Any] = Depends(verify_and_return_token),
) -> ResponseModel:
    """
    Edit specific voice settings.

    :param voice_id: ID of the voice to edit settings for.
    :param stability: Stability setting.
    :param similarity_boost: Similarity boost setting.
    :param payload: Verified token payload.
    :return: ResponseModel with the outcome of the operation.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    url = f"{get_base_url()}/voices/{voice_id}/settings/edit"
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                url,
                json={"stability": stability, "similarity_boost": similarity_boost},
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

    return ResponseModel(
        status=response.status_code,
        data=response.json(),
        message="Voice settings edited successfully",
        success=True,
    )


@router.post("/v1/voices/add", response_model=ResponseModel)
async def add_voice(
    name: str = Form(...),
    files: List[UploadFile] = File(...),
    description: str = Form(None),
    labels: str = Form(None),
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Add a new voice.

    :param name: The name of the voice.
    :param files: List of uploaded files for the voice.
    :param description: Optional description for the voice.
    :param labels: Optional labels for the voice.
    :param dependancies: Combined dependencies for the voice.
    :return: ResponseModel object with the added voice data.
    """
    await voice.get_voice_count(
        db=dependancies.db,
        user_id=dependancies.payload["user"].id,
    )

    response = await post_voice_data(
        {
            "name": name,
            "labels": labels,
            "description": description,
            "files": files,
        },
        get_base_url(),
    )
    voice_id = process_response(response)

    created_voice = await store_voice_in_db(
        dependancies.db,
        voice_id,
        {
            "name": name,
            "labels": labels,
            "description": description,
            "files": files,
        },
        dependancies.payload["user"].id,
    )

    redis_key = f"voices-{dependancies.payload['user'].id}-1-9"  # noqa: E501, WPS237
    voices = await dependancies.redis.get(redis_key)
    if voices:
        voices = json.loads(voices)
    else:
        voices = {"voices": [], "pagination": {}}

    voices["voices"].insert(0, object_as_dict(created_voice))

    await dependancies.redis.set(
        redis_key,
        json.dumps(voices, cls=CustomJSONEncoder),
        ex=60 * 60,
    )

    return ResponseModel(
        status=status.HTTP_200_OK,
        data=object_as_dict(created_voice),
        message="Voice added successfully",
        success=True,
    )


@router.post("/v1/voices/{voice_id}/edit", response_model=ResponseModel)
async def edit_voice(
    voice_data: VoiceEditData = Depends(),
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Edit an existing voice.

    :param voice_data: Data for the voice to be edited.
    :param dependancies: Dependencies injected by FastAPI.
    :return: ResponseModel with the outcome of the operation.
    :raises HTTPException: If the HTTP request fails.
    """
    response = await post_edit_voice_data(voice_data, get_base_url())
    if not response:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve a valid response.",
        )
    return ResponseModel(
        status=response.status_code,
        data=response.json(),
        message="Voice edited successfully",
        success=True,
    )


async def post_edit_voice_data(voice_data: VoiceEditData, base_url: str):
    """
    Edit voice data for a specific voice ID.

    :param voice_data: The data to edit the voice with.
    :type voice_data: VoiceEditData
    :param base_url: The base URL of the API.
    :type base_url: str
    :return: The response from the API.
    :rtype: httpx.Response
    :raises: httpx.HTTPError, Exception
    """
    url = f"{base_url}/voices/{voice_data.voice_id}/edit"
    try:
        async with httpx.AsyncClient() as client:
            return await client.post(
                url,
                headers=headers_with_key,
                data={
                    "name": voice_data.name,
                    "labels": voice_data.labels,
                    "description": voice_data.description,
                },
                files=format_files_for_upload(voice_data.files),
            )
    except (httpx.HTTPError, Exception) as err:
        handle_httpx_error(err)


@router.delete("/v1/voices/{voice_id}", response_model=ResponseModel)
async def delete_voice(
    voice_id: str,
    page: int = Query(1, alias="page"),
    per_page: int = Query(9, alias="per_page"),
    dependencies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Delete a voice by its ID.

    :param voice_id: The ID of the voice to be deleted.
    :param page: The page number for pagination (default: 1).
    :param per_page: The number of items per page for pagination (default: 9).
    :param dependencies: The combined dependencies object.
    :return: A ResponseModel object containing the status, data,
             message, and success flag.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.delete(
                f"{get_base_url()}/voices/{voice_id}",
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

    await voice.delete_voice_from_db(
        db=dependencies.db,
        user_id=dependencies.payload["user"].id,
        voice_id=voice_id,
    )

    redis_key = f"voices-{dependencies.payload['user'].id}-{page}-{per_page}"  # noqa: E501, WPS237, WPS221
    voices = await dependencies.redis.get(redis_key)
    if voices:
        voices = json.loads(voices)
        voices = {
            "voices": [
                voice for voice in voices["voices"] if voice["voice_id"] != voice_id
            ],
        }
        await dependencies.redis.set(
            redis_key,
            json.dumps(voices, cls=CustomJSONEncoder),
            ex=60 * 60,
        )

    return ResponseModel(
        status=response.status_code,
        data=response.json(),
        message="Voice deleted successfully",
        success=True,
    )


@router.post("/upload-voices")
async def upload_voices(
    file: UploadFile = File(...),
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Uploads voices from a JSON file.

    :param file: The JSON file containing the voices to be uploaded.
    :type file: UploadFile
    :param dependancies: The combined dependencies required for the upload process.
    :type dependancies: CombinedDependencies
    :return: The response model containing the uploaded voices.
    :rtype: ResponseModel
    :raises UnauthorisedRoute: If the user is not authorized to upload voices.
    :raises HTTPException: If there is an error during the upload process.
    """
    try:
        if dependancies.payload["user"].role != "admin":
            raise UnauthorisedRoute()
        content = await file.read()
        data = json.loads(content)
        voices = data.get("voices", [])
        await voice.add_voices_from_json(
            dependancies.db,
            dependancies.payload["user"].id,
            voices,
        )

        return ResponseModel(
            status=status.HTTP_200_OK,
            data={
                "voices": voices,
            },
            message="Voices added successfully",
            success=True,
        )
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid JSON format",
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=err,
        )
