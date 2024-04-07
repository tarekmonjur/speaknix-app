from typing import Optional, Union

import httpx
from fastapi import HTTPException


def get_base_url() -> str:
    """Returns the ElevenLabs API Endpoint.

    :return: String containing the URL.
    """
    return "https://api.elevenlabs.io/v1"


def handle_httpx_error(
    err: Union[httpx.HTTPError, Exception],
    response: Optional[httpx.Response] = None,
) -> None:
    """
    Handles HTTP errors raised by httpx and raises an appropriate FastAPI HTTPException.

    The function inspects the httpx response to extract relevant error details.

    :param err: The httpx and general exception to handle.
    :type err: Union[httpx.HTTPError, Exception]
    :param response: The httpx response associated with the exception, if available.
    :type response: Optional[httpx.Response]
    :raises HTTPException: A FastAPI exception with an appropriate status code
                           and error detail.

    :Example:

    .. code-block:: python

        try:
            async with httpx.AsyncClient() as client:
                response = await client.get('http://example.com')
                if response.status_code != status.HTTP_200_OK:
                    detail = response.json().get("detail", "Unknown error")
                    raise httpx.HTTPError(f"Error: {detail}")
        except (httpx.HTTPError, Exception) as err:
            handle_httpx_error(err, response)
    """
    if response is None:
        detail = "No response obtained"
        status_code = 500
    elif isinstance(err, httpx.HTTPError):
        status_code = response.status_code
        detail = get_error_detail(response, err)
    else:
        status_code = 500
        detail = str(err)

    raise HTTPException(
        status_code=status_code,
        detail=detail,
    )


def get_error_detail(response: httpx.Response, err: httpx.HTTPError) -> str:
    """
    Extracts error details from an HTTP response.

    This function checks the content type of the response to determine how to extract
    error details. If the response has a JSON content type, it attempts to extract the
    error message from the JSON data. If the response is not in JSON format, it falls
    back to using the response text or the default error message.

    :param response: The HTTP response.
    :type response: httpx.Response
    :param err: The HTTP error.
    :type err: httpx.HTTPError
    :return: The extracted error detail as a string.
    :rtype: str
    """
    if response.headers.get("Content-Type") == "application/json":
        json_response = response.json()
        detail_content = json_response.get("detail", str(err))
        if isinstance(detail_content, dict):
            return detail_content.get("message", str(err))
        return detail_content
    return response.text or str(err)
