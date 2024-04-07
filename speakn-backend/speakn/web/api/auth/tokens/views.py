from datetime import datetime, timedelta
from typing import Any, Dict, Optional, Tuple

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.crud.refresh_token import (
    add_or_update_refresh_token,
    get_refresh_token_for_user,
)
from speakn.db.crud.revoked_token import revoke_token_from_db
from speakn.db.dependencies import get_db_session
from speakn.db.models.refresh_tokens import RefreshToken
from speakn.settings import settings
from speakn.web.api.auth.helpers import (
    create_user_tokens,
    validate_refresh_token,
    validate_reset_code,
)
from speakn.web.api.auth.schemas import VerifyResetCodeRequest
from speakn.web.api.dependancies import verify_and_return_token
from speakn.web.api.schemas import ResponseModel

router = APIRouter(prefix="/token", tags=["tokens"])


async def validate_and_get_refresh_token(
    db: AsyncSession,
    token: str,
) -> Tuple[Dict[str, Any], Optional[RefreshToken], str]:
    """
    Validate the refresh token and retrieve user data and the associated refresh token.

    :param db: Database session.
    :type db: AsyncSession
    :param token: The refresh token.
    :type token: str
    :return: A tuple containing user data and the associated refresh token (or None).
    :rtype: Tuple[Dict[str, Any], Optional[RefreshToken]]
    """
    user_data, old_jti = await validate_refresh_token(
        db=db,
        refresh_token=token,
    )
    refresh_token = await get_refresh_token_for_user(
        db=db,
        user_id=user_data["id"],
    )
    return user_data, refresh_token, old_jti


@router.post("/refresh", response_model=ResponseModel)
async def refresh_token(
    token: str,
    db: AsyncSession = Depends(get_db_session),
) -> ResponseModel:
    """
    Refresh the access token.

    :param token: The refresh token.
    :type token: str
    :param db: Database session.
    :type db: AsyncSession
    :return: The response model containing the new access and refresh tokens.
    :rtype: ResponseModel
    :raises HTTPException: If the refresh token is invalid or does not match
                           any in the database.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid token format",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_data, old_refresh_token, jti = await validate_and_get_refresh_token(
        db,
        token,
    )

    await revoke_token_from_db(db=db, jti=jti)

    if not old_refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    new_access_token, new_refresh_token, jti = create_user_tokens(
        user_data["email"],
        user_data["id"],
        user_data["stripe_customer_id"],
        user_data["role"],
    )

    await add_or_update_refresh_token(
        db=db,
        user_id=str(user_data["id"]),
        refresh_token=str(new_refresh_token),
        expires_at=datetime.utcnow()
        + timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES),
        jti=jti,
    )

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="Token refreshed",
        data={
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "access_token_expires_in": (
                datetime.utcnow()
                + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            ).isoformat(),
            "refresh_token_expires_in": (
                datetime.utcnow()
                + timedelta(
                    minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES,
                )
            ).isoformat(),
            "token_type": "bearer",
            "jti": jti,
        },
    )


@router.post("/verify-access-token", response_model=ResponseModel)
async def verify_access_token(
    payload: Dict[str, Any] = Depends(verify_and_return_token),
) -> ResponseModel:
    """
    Verifies the access token.

    :param payload: The token payload.
    :type payload: Dict[str, Any]
    :return: The response model containing the user data and tokens.
    :rtype: ResponseModel
    """
    return ResponseModel(
        status=status.HTTP_200_OK,
        data={
            "user": payload["user"].to_dict(),
            "token": payload["payload"],
        },
        message="Access token is valid",
        success=True,
    )


@router.post("/verify-reset-code", response_model=ResponseModel)
async def verify_reset_code(
    form_data: VerifyResetCodeRequest,
    db: AsyncSession = Depends(get_db_session),
) -> ResponseModel:
    """
    Verify whether the provided reset code is valid.

    :param form_data: The form data containing the user's email and reset code.
    :type form_data: VerifyResetCodeRequest
    :param db: The database session.
    :type db: AsyncSession
    :return: A response model containing the status and a success message.
    :rtype: ResponseModel
    :raises HTTPException: If the user does not exist.
    :raises HTTPException: If the reset code is invalid or expired.
    """
    try:
        is_validation = False
        await validate_reset_code(db, form_data.email, form_data.code, is_validation)
    except HTTPException as http_exc:
        if "expired" in str(http_exc.detail) or "invalid" in str(http_exc.detail):
            raise http_exc
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=http_exc.detail,
        )

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="Reset code is valid",
    )


@router.post("/revoke_token")
async def revoke_token(
    db: AsyncSession = Depends(get_db_session),
    payload: Dict[str, Any] = Depends(verify_and_return_token),
) -> ResponseModel:
    """
    Revoke a specific token.

    :param db: The database session.
    :type db: AsyncSession
    :param payload: The token payload.
    :type payload: Dict[str, Any]
    :return: Response containing the revocation status.
    :rtype: ResponseModel
    """
    jti = payload["payload"]["jti"]

    await revoke_token_from_db(db=db, jti=jti)

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="Token has been revoked",
    )
