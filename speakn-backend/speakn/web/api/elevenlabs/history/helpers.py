from typing import Any, Dict, Optional

from fastapi import APIRouter

from speakn.db.crud.history import HistoryQuery
from speakn.settings import settings

router = APIRouter(
    prefix="/elevenlabs",
    tags=["ElevenLabs history"],
)


xi_api_key = settings.xi_api_key


def create_history_query(
    page: int = 1,
    per_page: int = 10,
    start_after_history_item_id: Optional[str] = None,
    voice_id: Optional[str] = None,
    is_api: Optional[bool] = False,
) -> HistoryQuery:
    """
    Create a HistoryQuery object with the given parameters.

    :param page: The page number to retrieve.
    :type page: int
    :param per_page: The number of items per page.
    :type per_page: int
    :param start_after_history_item_id: The ID of the history
                                        item to start after.
    :type start_after_history_item_id: str or None
    :param voice_id: The ID of the voice to filter by.
    :type voice_id: str or None
    :param is_api: Whether the query is for the API or not.
    :type is_api: bool or None
    :return: A HistoryQuery object with the given parameters.
    :rtype: HistoryQuery
    """
    return HistoryQuery(
        page=page,
        per_page=per_page,
        start_after_history_item_id=start_after_history_item_id,
        voice_id=voice_id,
        is_api=is_api,
    )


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


def construct_params(
    page_size: int,
    start_after_history_item_id: Optional[str],
) -> Dict[str, Any]:
    """
    Construct parameters for the API request based on given arguments.

    :param page_size: Number of history items to retrieve.
    :type page_size: int
    :param start_after_history_item_id: ID after which to start retrieving
                                        history items, defaults to None.
    :type start_after_history_item_id: Optional[str]
    :return: Dictionary containing the necessary parameters.
    :rtype: dict

    Usage:
    ::

        # Example usage of construct_params
        params = construct_params(page_size=10, start_after_history_item_id="123")
    """
    params_data = {
        "page_size": page_size,
        "start_after_history_item_id": start_after_history_item_id,
    }
    return {key: val for key, val in params_data.items() if val is not None}
