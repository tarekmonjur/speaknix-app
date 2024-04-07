from typing import Any, Dict, Literal, Optional

from fastapi.responses import JSONResponse
from pydantic import BaseModel, root_validator


class PaginationModel(BaseModel):
    """
    Represents pagination details.

    :ivar page: Current page number.
    :vartype page: int
    :ivar is_last: Indicates if it's the last page.
    :vartype is_last: bool
    :ivar total_pages: Total number of pages.
    :vartype total_pages: int
    :ivar total_items: Total number of items across all pages.
    :vartype total_items: int
    :ivar items_per_page: Number of items per page.
    :vartype items_per_page: int
    """

    page: Optional[int]
    is_last: Optional[bool] = None
    total_pages: Optional[int] = None
    total_items: Optional[int]
    items_per_page: Optional[int]

    @root_validator(pre=True)
    def calculate_pagination(
        cls,  # noqa: N805
        values: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Calculate pagination attributes for a given dataset.

        :param values: Dictionary containing total_items, items_per_page, and page.
        :return: Updated dictionary with total_pages and is_last attributes.
        :raises ValueError: If required pagination values are missing.
        """
        total_items = values.get("total_items", 0)
        per_page = values.get("items_per_page", 10)
        page = values.get("page", 1)

        if total_items is None or per_page is None or page is None:
            raise ValueError("Required pagination values are missing")

        total_pages = (total_items + per_page - 1) // per_page
        values["total_pages"] = total_pages
        values["is_last"] = page >= total_pages

        return values


class ResponseModel(BaseModel):
    """
    This class represents a response model.

    Attributes:
        status: The status code of the response.
        success: Whether the request was successful.
        data: The data of the response.
        message: A message describing the response.
        error: An error message, if any.
    """

    status: int
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    pagination: Optional[PaginationModel] = None
    message: str


class ErrorModel(BaseModel):
    """
    This class represents an error model.

    Attributes:
        status: The status code of the error.
        success: Always False for this error model.
        message: A brief message about the error.
        error: A dictionary containing the detail and description of the error.
    """

    status: int
    success: Literal[False] = False
    error: str
    error_type: str


def to_json_response(response_model: ResponseModel) -> JSONResponse:
    """
    Convert a ResponseModel instance to a JSONResponse.

    This function takes a ResponseModel instance, removes any null
    attributes, extracts the status code, and returns a JSONResponse
    with the remaining ResponseModel data as content.

    :param response_model: The ResponseModel instance to convert.
    :type response_model: ResponseModel
    :return: The JSONResponse representation of the ResponseModel.
    :rtype: JSONResponse
    """
    response_dict = response_model.model_dump()

    status_code = response_dict.pop("status", None)

    return JSONResponse(content=response_dict, status_code=status_code)
