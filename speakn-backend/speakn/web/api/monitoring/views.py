from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.dependencies import get_db_session
from speakn.web.api.schemas import ResponseModel
from speakn.web.api.schemas import to_json_response as convert_to_json_response

router = APIRouter()


@router.get("/health")
async def health_check(
    request: Request,
    db: AsyncSession = Depends(get_db_session),
) -> JSONResponse:
    """
    Health check endpoint for the API.

    :param request: The incoming request object.
    :type request: Request
    :param db: The database session object.
    :type db: AsyncSession
    :return: A JSON response indicating the health status of the API.
    :rtype: JSONResponse
    """
    return convert_to_json_response(
        response_model=ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Works",
            data={"data": "Works"},
        ),
    )
