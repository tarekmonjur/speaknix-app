import json
from datetime import datetime
from typing import IO, Any, Dict, List, Tuple

import httpx
from fastapi import HTTPException, UploadFile, status

from speakn.db.crud import voice
from speakn.db.models.voices import Voice
from speakn.web.api.elevenlabs.helpers import headers_with_key
from speakn.web.api.elevenlabs.utils.utils import handle_httpx_error

FileFormat = Dict[str, Tuple[str, IO[bytes], str]]
PreparedFile = Tuple[str, IO[bytes]]


def prepare_files(files: List[UploadFile]) -> List:
    """
    Prepare the list of files for httpx client.

    :param files: List of files to be prepared.
    :type files: List[UploadFile]
    :return: List of tuples where each tuple contains the field name,
             a tuple of the filename, file content, and content type.
    :rtype: List
    """
    return [("files", (file.filename, file.file, file.content_type)) for file in files]


def format_files_for_upload(
    files: List[UploadFile],
) -> FileFormat:
    """
    Format files for uploading.

    :param files: List of uploaded files.
    :return: Dictionary of formatted files.
    """
    return {
        f"file_{index}": (
            file.filename if file.filename else "unknown",
            file.file,
            file.content_type if file.content_type else "unknown",
        )
        for index, file in enumerate(files)
    }


async def post_voice_data(voice_data: Dict[str, Any], base_url: str):
    """
    Sends a POST request to add voice data to the specified base URL.

    :param voice_data: A dictionary containing the voice data to be added.
    :type voice_data: Dict[str, Any]
    :param base_url: The base URL to send the POST request to.
    :type base_url: str
    :return: The response from the POST request.
    :rtype: httpx.Response
    :raises HTTPError: If the HTTP request fails.
    """
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{base_url}/voices/add",
                headers={
                    "accept": "application/json",
                    "xi-api-key": headers_with_key["xi-api-key"],
                },
                data={
                    "name": voice_data.get("name", ""),
                    "description": voice_data.get("description", ""),
                    "labels": voice_data.get("labels", ""),
                },
                files=prepare_files(voice_data["files"]),
            )

            if response.status_code != status.HTTP_200_OK:
                detail = response.json().get("detail", "Unknown error")
                raise httpx.HTTPError(f"Error: {detail}")

        return response
    except (httpx.HTTPError, Exception) as err:
        handle_httpx_error(err, response)


def process_response(response):
    """
    Process the response from the API and return the voice_id.

    :param response: The response object from the API.
    :type response: requests.Response
    :raises HTTPException: If the response is None or voice_id
                           is not found in the response.
    :return: The voice_id from the response.
    :rtype: str
    """
    if response is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve a valid response.",
        )
    voice_id = response.json().get("voice_id")
    if not voice_id:
        raise HTTPException(
            detail="Failed to retrieve voice_id from the response.",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
    return voice_id


async def store_voice_in_db(db, voice_id, voice_data, user_id) -> Voice:
    """
    Store a new voice in the database.

    :param db: The database session.
    :type db: sqlalchemy.orm.Session
    :param voice_id: The ID of the voice to store.
    :type voice_id: str
    :param voice_data: The data of the voice to store.
    :type voice_data: VoiceData
    :param user_id: The ID of the user who owns the voice.
    :type user_id: int
    :return: The newly created Voice object.
    :rtype: Voice
    """
    return await voice.create_voice_on_db(
        db,
        Voice(
            voice_id=voice_id,
            user_id=user_id,
            name=voice_data["name"],
            description=voice_data["description"],
            labels=json.dumps(voice_data["labels"]) if voice_data["labels"] else None,
            created_at=datetime.utcnow(),
            is_common=False,
            # is_common=True,
        ),
    )
