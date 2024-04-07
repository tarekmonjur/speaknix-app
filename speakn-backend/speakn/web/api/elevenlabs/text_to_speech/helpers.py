import json
from typing import Any, Dict, Tuple

import httpx
from fastapi import HTTPException, status
from redis.asyncio import Redis

from speakn.settings import settings
from speakn.web.api.dependancies import CustomJSONEncoder
from speakn.web.api.elevenlabs.helpers import generate_and_save_response_to_file
from speakn.web.api.elevenlabs.text_to_speech.models import TTSSettings
from speakn.web.api.elevenlabs.utils.utils import get_base_url, handle_httpx_error

xi_api_key = settings.xi_api_key


def get_request_payload(
    tts_settings: TTSSettings,
) -> Tuple[Dict[str, str], Dict[str, Any]]:
    """
    Generates the headers and data payload for the TTS API request.

    :param tts_settings: The TTS settings to generate the payload for.
    :type tts_settings: TTSSettings
    :return: A tuple where the first element represents the headers
             and the second element is the data payload for the request.
    :rtype: Tuple[Dict[str, str], Dict[str, Any]]
    """
    headers = {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": xi_api_key,
    }

    data = {
        "text": tts_settings.text,
        "model_id": tts_settings.voice_model_id,
        "voice_settings": {
            "stability": tts_settings.voice_settings.stability,
            "similarity_boost": tts_settings.voice_settings.similarity_boost,
            "style": tts_settings.voice_settings.style,
            "use_speaker_boost": tts_settings.voice_settings.use_speaker_boost,
        },
    }

    return headers, data


async def get_response(
    url: str,
    data: Dict[str, Any],
    headers: Dict[str, str],
) -> httpx.Response:
    """
    Send a POST request to the specified URL with the given data and headers.

    :param url: The URL to send the request to.
    :param data: The data to be sent in the request body as JSON.
    :param headers: The headers to be included in the request.
    :return: The response object received from the server.
    :raises HTTPError: If the response status code is not 200.
    :raises ValueError: If a valid response cannot be obtained from the server.
    """
    response = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=data, headers=headers)
            if response.status_code != status.HTTP_200_OK:
                detail = response.json().get("detail", "Unknown error")
                raise httpx.HTTPError(f"Error: {detail}")
    except (httpx.HTTPError, Exception) as err:
        handle_httpx_error(err, response)

    if response is None:
        raise ValueError("Failed to obtain a valid response from the server.")

    return response


async def fetch_response(
    url: str,
    data: Dict[str, Any],
    headers: Dict[str, str],
) -> httpx.Response:
    """
    Fetch the response for a given URL.

    :param url: The endpoint URL to which the request should be made.
    :type url: str
    :param data: The payload/data for the POST request.
    :type data: Dict[str, Any]
    :param headers: Headers to be included in the request.
    :type headers: Dict[str, str]
    :return: Returns the httpx response object.
    :rtype: httpx.Response
    :raises HTTPException: If the request results in an `httpx.HTTPError`.
    """
    try:
        return await get_response(url, data, headers)
    except httpx.HTTPError as http_error:
        status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        response_attr = getattr(http_error, "response", None)
        if response_attr:
            status_code = response_attr.status_code
        raise HTTPException(
            status_code=status_code,
            detail="Failed to process text-to-speech request.",
        )


async def fetch_and_save_audio(
    voice_id: str,
    tts_settings: TTSSettings,
) -> Tuple[str, str, str, str]:
    """
    Fetch audio for given voice ID and TTS settings, and save to file.

    Constructs the URL for the TTS API using the voice ID, prepares the
    request payload with the TTS settings, fetches the audio, and saves it.

    :param voice_id: ID for TTS conversion.
    :param tts_settings: TTS conversion settings.
    :return: File path of saved audio.
    """
    headers, data = get_request_payload(tts_settings)

    response = await fetch_response(
        f"{get_base_url()}/text-to-speech/{voice_id}",
        data,
        headers,
    )

    file = generate_and_save_response_to_file(
        response,
        response.headers.get("history-item-id"),
    )

    return (
        file["file_name"],
        response.headers.get("history-item-id"),
        response.headers.get("request-id"),
        file["content_type"],
    )


async def process_tts_request(
    voice_id: str,
    tts_settings: TTSSettings,
) -> Dict[str, str]:
    """
    Process a text-to-speech request.

    :param voice_id: The ID of the voice to use for the text-to-speech request.
    :type voice_id: str
    :param tts_settings: The settings for the text-to-speech request.
    :type tts_settings: TTSSettings
    :return: A tuple containing the output file path, history item ID,
             request ID, and content type.
    :rtype: Tuple[str, str, str, str]
    """
    tts = await fetch_and_save_audio(voice_id, tts_settings)
    return {
        "output_file_path": tts[0],
        "history_item_id": tts[1],
        "request_id": tts[2],
        "content_type": tts[3],
    }


async def update_user_subscription_redis(
    user_id: str,
    redis: Redis,
    new_characters: int,
):
    """
    Update the user's subscription data in Redis.

    :param user_id: The ID of the user whose subscription data is
                    being updated.
    :type user_id: str
    :param redis: The Redis instance to use for caching the updated
                   subscription data.
    :type redis: Redis
    :param new_characters: The number of new characters to subtract from the
                           remaining characters and add to the characters used.
    :type new_characters: int
    """
    cache_key = f"subscription-{user_id}"
    cached_data = await redis.get(cache_key)
    if cached_data:
        subscription_data = json.loads(cached_data)
        subscription_data["remaining_characters"] -= new_characters
        subscription_data["characters_used"] += new_characters
        await redis.set(
            cache_key,
            json.dumps(subscription_data, cls=CustomJSONEncoder),
            ex=60 * 60,
        )
