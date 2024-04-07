import os
import tempfile
from typing import Dict, Optional

import httpx
from fastapi import HTTPException, status
from fastapi.responses import FileResponse

from speakn.db.models.history import History
from speakn.settings import settings

headers_with_key = {"Accept": "application/json", "xi-api-key": settings.xi_api_key}
headers_without_key = {"Accept": "application/json"}


def file_response_generator(
    content_type: str,
    output_file_path: str,
    history: Optional[History] = None,
    characters_consumed: Optional[int] = None,
) -> FileResponse:
    """
    Generate a `FileResponse` for sending files to the client.

    :param characters_consumed: The number of characters consumed by the text2speech
                                API.
    :type characters_consumed: int
    :param content_type: The MIME type of the file to be sent.
    :type content_type: str
    :param output_file_path: The absolute path to the file on the server.
    :type output_file_path: str
    :param history: The text2speech history.
    :type history: History
    :return: A FastAPI `FileResponse` ready to be returned from an endpoint.
    :rtype: FileResponse
    """
    file_name = os.path.basename(output_file_path)
    content_disposition = f"attachment; filename={file_name}"

    headers = {
        "Content-Disposition": content_disposition,
        "X-Characters-Consumed": str(characters_consumed),
    }

    if history is not None:
        headers["X-History-Item-Id"] = str(history.history_item_id)
        headers["X-History-Created-At"] = history.created_at.isoformat()
        headers["X-Voice-Name"] = str(history.voice.name)

    return FileResponse(
        path=output_file_path,
        media_type=content_type,
        headers=headers,
    )


def generate_and_save_response_to_file(
    response: httpx.Response,
    history_item_id: str,
) -> Dict[str, str]:
    """
    Save the content of the response to a temporary file and return the file path.

    :param response: HTTP response object.
    :param history_item_id: History item ID for naming the file.
    :return: File path of the saved temporary file.
    :raises HTTPException: When failed to generate temporary file.
    """
    content_type = response.headers.get("content-type", "audio/mp3")
    file_suffix = content_type.split("/")[1]
    file_name = None

    with tempfile.NamedTemporaryFile(
        prefix=f"{history_item_id}_",
        suffix=f".{file_suffix}",
        delete=False,
    ) as temp_file:
        audio_data = response.content
        temp_file.write(audio_data)
        file_name = temp_file.name

    if file_name is None:
        raise HTTPException(
            detail="Failed to generate temporary file.",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    return {
        "file_name": file_name,
        "content_type": content_type,
    }


async def cleanup_file(file_path: str) -> None:
    """
    Attempt to delete a file at the specified path.

    :param file_path: The path of the file to be deleted.
    :type file_path: str
    """
    try:
        os.remove(file_path)
    except Exception:  # noqa: S110
        pass  # noqa: WPS420
