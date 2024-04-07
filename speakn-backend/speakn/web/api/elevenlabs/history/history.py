import asyncio
import json
from typing import Any, AsyncGenerator, Dict, List, NamedTuple, Optional, Tuple

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from fastapi.responses import FileResponse, StreamingResponse
from redis.asyncio import Redis

from speakn.db.crud.history import (
    HistoryQuery,
    get_histories,
    get_histories_from_list,
    get_history_item_by_id,
)
from speakn.settings import settings
from speakn.web.api.dependancies import (
    CombinedDependencies,
    CustomJSONEncoder,
    get_combined_dependencies,
)
from speakn.web.api.elevenlabs.helpers import (
    cleanup_file,
    file_response_generator,
    generate_and_save_response_to_file,
)
from speakn.web.api.elevenlabs.history.helpers import (
    construct_headers,
    construct_params,
    create_history_query,
)
from speakn.web.api.elevenlabs.utils.utils import get_base_url, handle_httpx_error
from speakn.web.api.schemas import ResponseModel
from speakn.web.utils import rate_limiter, retrieve_cached_data

router = APIRouter(
    prefix="/elevenlabs",
    tags=["ElevenLabs history"],
)

xi_api_key = settings.xi_api_key


class HistoryItem(NamedTuple):
    """
    Represents an item in the history.

    :param identifier: The identifier of the history item.
    :type identifier: str
    :param details: The details of the history item.
    :type details: Optional[Dict[str, Any]]
    """

    identifier: str
    details: Optional[Dict[str, Any]]


async def return_cached_data(
    user_id: str,
    page: int,
    redis: Redis,
    is_api: Optional[bool],
) -> HistoryItem:
    """
    Retrieve cached history data for a given user and page number.

    :param user_id: The ID of the user whose history data is being retrieved.
    :type user_id: str
    :param is_api: Whether the query is for the API or not.
    :type is_api: bool or None
    :param page: The page number of the history data to retrieve.
    :type page: int
    :param redis: The Redis instance used for caching.
    :type redis: Redis
    :return: A HistoryItem object containing the retrieved history data.
    :rtype: HistoryItem
    """
    cache_key = f"history-{user_id}-{page}-{is_api}"
    history = await retrieve_cached_data(cache_key, redis)
    if history:
        return HistoryItem(
            identifier=cache_key,
            details={"count": len(history["history"]), "history": history["history"]},
        )
    return HistoryItem(identifier=cache_key, details=None)


async def get_histories_data(
    query_params: HistoryQuery,
    dependancies: CombinedDependencies,
) -> Optional[Dict[str, Any]]:
    """
    Retrieve histories data from cache or database.

    :param query_params: Query parameters for filtering histories data.
    :type query_params: HistoryQuery
    :param dependancies: Dependencies needed for retrieving histories data.
    :type dependancies: CombinedDependencies
    :return: Histories data if found, otherwise None.
    :rtype: Optional[Dict[str, Any]]
    """
    user_id = str(dependancies.payload["user"].id)
    cache_key, histories_data = await return_cached_data(
        user_id,
        query_params.page,
        dependancies.redis,
        query_params.is_api,
    )
    if histories_data:
        return histories_data
    if query_params.is_api:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{get_base_url()}/history",
                headers=construct_headers(),
                params=construct_params(
                    query_params.per_page,
                    query_params.start_after_history_item_id,
                ),
            )
        histories_data = response.json()
    else:
        query_params.user_id = user_id
        histories_data = await get_histories(
            db=dependancies.db,
            query_params=query_params,
        )

    await dependancies.redis.set(
        cache_key,
        json.dumps(histories_data, cls=CustomJSONEncoder),
        ex=60 * 10,
    )

    return histories_data


@router.get("/v1/history")
@rate_limiter.limit("20/minute")
async def get_history(
    request: Request,
    query_params: HistoryQuery = Depends(create_history_query),
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Retrieve a list of user's history.

    :param request: The incoming request.
    :type request: Request
    :param query_params: The query parameters for the history request.
    :type query_params: HistoryQuery
    :param dependancies: The dependencies needed for the history request.
    :type dependancies: CombinedDependencies
    :return: The response model containing the history data.
    :rtype: ResponseModel
    """
    histories_data = await get_histories_data(query_params, dependancies)

    if not histories_data:
        return ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            data={"count": 0, "history": []},
            message="History retrieved successfully.",
        )

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        data={
            "count": len(histories_data["history"]),
            "history": histories_data["history"],
        },
        message="History retrieved successfully.",
        pagination=histories_data["pagination"]
        if "pagination" in histories_data
        else None,
    )


@router.get("/v1/history/{history_item_id}")
async def get_history_item(
    history_item_id: str,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Retrieves a specific history item by its ID.

    :param history_item_id: ID of the history item to retrieve.
    :param dependancies: Combined dependencies object containing required resources.
    :return: ResponseModel containing the specified history item data.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    url = f"{get_base_url()}/history/{history_item_id}"
    await get_history_item_by_id(
        dependancies.db,
        history_item_id,
        str(
            dependancies.payload["user"].id,
        ),
    )
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=construct_headers())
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
        success=True,
        data=response.json(),
        message="History item retrieved successfully.",
    )


@router.get("/v1/history/{history_item_id}/audio")
@rate_limiter.limit("10/minute")
async def get_history_item_audio(
    request: Request,
    history_item_id: str,
    background_tasks: BackgroundTasks,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> FileResponse:
    """
    Retrieves the audio of a specific history item by its ID.

    :param request: The incoming request.
    :type request: Request
    :param background_tasks: Background tasks for performing operations
                             outside the request-response cycle.
    :param history_item_id: ID of the history item for which to retrieve the audio.
    :param dependancies: Combined dependencies object containing required resources.
    :return: FileResponse containing the audio data in the same format.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    response = None
    history = await get_history_item_by_id(
        dependancies.db,
        history_item_id,
        str(dependancies.payload["user"].id),
    )
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{get_base_url()}/history/{history_item_id}/audio",
                headers=construct_headers(),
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

    file = generate_and_save_response_to_file(
        response,
        history_item_id,
    )

    background_tasks.add_task(cleanup_file, file["file_name"])

    return file_response_generator(
        content_type=file["content_type"],
        output_file_path=file["file_name"],
        history=history,
    )


@router.delete("/v1/history/{history_item_id}")
async def delete_history_item(
    history_item_id: str,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Deletes a specific history item by its ID.

    :param history_item_id: ID of the history item to delete.
    :param dependancies: Combined dependencies object containing required resources.
    :return: ResponseModel indicating the result of the deletion.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    url = f"{get_base_url()}/history/{history_item_id}"
    response = None
    await get_history_item_by_id(
        dependancies.db,
        history_item_id,
        str(dependancies.payload["user"].id),
    )
    try:
        async with httpx.AsyncClient() as client:
            response = await client.delete(url, headers=construct_headers())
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
        success=True,
        data=None,
        message="History item deleted successfully.",
    )


@router.post("/v1/history/download")
async def download_history(
    history_item_ids: List[str],
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> StreamingResponse:
    """
    Download history items as audio files.

    :param history_item_ids: List of history item IDs to download.
    :param dependancies: CombinedDependencies object containing the
                         necessary dependencies.
    :return: StreamingResponse object containing the audio files.
    :raises HTTPException: If the HTTP request fails.
    :raises HTTPError: If the HTTP request fails.
    """
    response = None
    await get_histories_from_list(
        dependancies.db,
        history_item_ids,
        str(dependancies.payload["user"].id),
    )
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{get_base_url()}/history/download",
                json={"history_item_ids": history_item_ids},
                headers={
                    "Accept": "*/*",
                    "Content-Type": "application/json",
                    "xi-api-key": xi_api_key,
                },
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

    return StreamingResponse(
        content=generate_stream(
            [
                (f"file_{index}.mp3", chunk)
                for index, chunk in enumerate(response.iter_bytes())
            ],
        ),
        media_type="audio/mpeg",
    )


async def generate_stream(
    files: List[Tuple[str, bytes]],
) -> AsyncGenerator[bytes, None]:
    """
    Generate a streaming response from a list of files.

    :param files: A list of tuples, each containing a filename and its content in bytes.
    :yields: Bytes for streaming the response.
    """
    for filename, content in files:
        header = f"Content-Disposition: inline; filename={filename}\n\n"
        yield header.encode("utf-8")
        await asyncio.sleep(0)
        yield content
        await asyncio.sleep(0)
