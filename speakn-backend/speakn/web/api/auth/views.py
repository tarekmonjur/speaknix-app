from datetime import datetime, timedelta
from typing import Any, Dict

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.crud.refresh_token import add_or_update_refresh_token
from speakn.db.crud.revoked_token import revoke_token_from_db
from speakn.db.dependencies import get_db_session
from speakn.db.models.reset_codes import ResetCode
from speakn.db.models.user import User, get_user_by_email_or_id
from speakn.db.models.user_sessions import update_user_session, validate_session
from speakn.settings import settings
from speakn.web.api.auth import helpers
from speakn.web.api.auth.models import verify_password
from speakn.web.api.auth.schemas import (
    LoginRequest,
    ResetPasswordAcceptRequest,
    UserCreate,
    UserOut,
)
from speakn.web.api.dependancies import (
    CombinedDependencies,
    get_combined_dependencies,
    verify_and_return_token,
)
from speakn.web.api.schemas import ResponseModel
from speakn.web.utils import rate_limiter

router = APIRouter(prefix="/auth", tags=["authentication"])


async def create_user_response(
    user_data: User,
    access_token: str,
    refresh_token: str,
    jti: str,
    db: AsyncSession,
) -> ResponseModel:
    """
    Create a response model for user registration or login.

    :param user_data: The user data.
    :type user_data: User
    :param access_token: The access token.
    :type access_token: str
    :param refresh_token: The refresh token.
    :type refresh_token: str
    :param jti: The JWT ID.
    :type jti: str
    :param db: Database session.
    :type db: AsyncSession
    :return: The response model containing user information and tokens.
    :rtype: ResponseModel
    """
    session_data = {
        "user_id": str(user_data.id),
        "is_active": True,
    }

    user_session = await update_user_session(
        db=db,
        session_data=session_data,
    )

    data = {
        "user": {
            "id": user_data.id,
            "name": user_data.name,
            "email": user_data.email,
            "created_at": user_data.created_at,
            "updated_at": user_data.updated_at,
            "session_id": str(user_session.id),
            "profile_pic_url": str(user_data.profile_pic_url),
            "is_session_active": session_data["is_active"],
            "stripe_customer_id": user_data.stripe_customer_id,
            "provider": user_data.provider,
        },
        "token": {
            "access_token": access_token,
            "token_type": "bearer",
            "refresh_token": refresh_token,
            "refresh_token_expires_in": (
                datetime.utcnow()
                + timedelta(
                    minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES,
                )
            ).isoformat(),
            "access_token_expires_in": (
                datetime.utcnow()
                + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            ).isoformat(),
            "jti": jti,
        },
    }

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        data=data,
        message="User Created Successfully",
    )


@router.post("/register/provider")
@rate_limiter.limit("5/minute")
async def provider_register(
    request: Request,
    db: AsyncSession = Depends(get_db_session),
):
    """
    Register a new user using a third-party provider.

    :param request: The request object.
    :type request: Request
    :param db: Database session dependency.
    :type db: AsyncSession
    :return: User registration response.
    :raises HTTPException: If the Authorization header is missing.
    """
    authorization = request.headers.get("Authorization")
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Authorization header is missing.",
        )

    user_data = await helpers.process_user_data(
        db,
        await helpers.get_user_info(
            helpers.get_token_from_authorization(authorization),
        ),
    )

    access_token, refresh_token, jti = helpers.create_user_tokens(
        str(user_data.email),
        str(user_data.id),
        str(user_data.stripe_customer_id),
        str(user_data.encrypted_role),
    )

    await helpers.update_refresh_token_info(db, user_data.id, refresh_token, jti)

    return await create_user_response(user_data, access_token, refresh_token, jti, db)


@router.post("/register", response_model=ResponseModel)
@rate_limiter.limit("5/minute")
async def register(
    request: Request,
    user: UserCreate,
    db: AsyncSession = Depends(get_db_session),
) -> ResponseModel:
    """
    Register a new user, generate verification code, and create user tokens.

    :param request: The request object.
    :type request: Request
    :param user: User registration data.
    :param db: Database session object for database operations.
    :return: ResponseModel object indicating the outcome of the registration process.
    """
    if user.verification_code:
        (
            user_data,
            access_token,
            refresh_token,
            jti,
        ) = await helpers.process_verification_code_registration(user, db)
        await add_or_update_refresh_token(
            db=db,
            user_id=str(user_data.id),
            refresh_token=refresh_token,
            expires_at=datetime.utcnow()
            + timedelta(
                minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES,
            ),
            jti=jti,
        )
        return await create_user_response(
            user_data,
            access_token,
            refresh_token,
            jti,
            db,
        )
    await helpers.process_new_registration(user, db)
    return ResponseModel(
        status=status.HTTP_201_CREATED,
        success=True,
        message="Verification code sent to your email",
    )


@router.post("/login/provider", response_model=ResponseModel)
async def provider_login(  # noqa: WPS217
    request: Request,
    db: AsyncSession = Depends(get_db_session),
) -> ResponseModel:
    """
    Authenticate a user and generate an access token.

    :param request: The request object.
    :type request: Request
    :param db: Database session.
    :type db: AsyncSession
    :return: The response model containing the token and user information.
    :rtype: ResponseModel
    :raises HTTPException: If the email does not exist or the password is incorrect.
    """
    if request.headers.get("Authorization"):
        await helpers.validate_authorization(request.headers.get("Authorization"))
        firebase_user = await helpers.get_user_info(
            (
                request.headers.get("Authorization").split(" ")[1]  # type: ignore
                if request.headers.get("Authorization")
                else ""
            ),
        )
        if firebase_user:
            user_data = await get_user_by_email_or_id(db=db, email=firebase_user.email)
            if not user_data:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="User does not exist",
                )

            await helpers.validate_user(user_data, firebase_user)

            access_token, refresh_token, jti = helpers.create_user_tokens(
                str(user_data.email),
                str(user_data.id),
                str(user_data.stripe_customer_id),
                str(user_data.encrypted_role),
            )

            await add_or_update_refresh_token(
                db=db,
                user_id=str(user_data.id),
                refresh_token=refresh_token,
                expires_at=datetime.utcnow()
                + timedelta(
                    minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES,
                ),
                jti=jti,
            )

            return await create_user_response(
                user_data,
                access_token,
                refresh_token,
                jti,
                db,
            )

    return ResponseModel(
        status=status.HTTP_400_BAD_REQUEST,
        success=False,
        message="Invalid token",
    )


@router.post("/login", response_model=ResponseModel)
async def login(
    form_data: LoginRequest,
    db: AsyncSession = Depends(get_db_session),
) -> ResponseModel:
    """
    Authenticate a user and generate an access token.

    :param form_data: The login request data.
    :type form_data: LoginRequest
    :param db: Database session.
    :type db: AsyncSession
    :return: The response model containing the token and user information.
    :rtype: ResponseModel
    :raises HTTPException: If the email does not exist or the password is incorrect.
    """
    user_data = await get_user_by_email_or_id(db=db, email=form_data.email)
    if user_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User does not exist",
        )

    if user_data.provider != settings.domain:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Please login using {user_data.provider}",
        )

    if not verify_password(form_data.password, str(user_data.password)):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Password is incorrect",
        )
    access_token, refresh_token, jti = helpers.create_user_tokens(
        str(user_data.email),
        str(user_data.id),
        str(user_data.stripe_customer_id),
        str(user_data.encrypted_role),
    )

    await add_or_update_refresh_token(
        db=db,
        user_id=str(user_data.id),
        refresh_token=refresh_token,
        expires_at=datetime.utcnow()
        + timedelta(
            minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES,
        ),
        jti=jti,
    )

    return await create_user_response(
        user_data,
        access_token,
        refresh_token,
        jti,
        db,
    )


@router.post("/logout")
async def logout(
    session_id: str,
    db: AsyncSession = Depends(get_db_session),
    payload: Dict[str, Any] = Depends(verify_and_return_token),
) -> ResponseModel:
    """
    Log out the user and update the user session.

    :param session_id: The session identifier.
    :type session_id: str
    :param db: Database session.
    :type db: AsyncSession
    :param payload: The payload.
    :type payload: Dict[str, Any]
    :return: A ResponseModel containing the status of the logout operation.
    :rtype: ResponseModel
    :raises HTTPException: If the session_id does not exist.
    """
    session = await validate_session(
        db=db,
        session_id=session_id,
    )

    if not session.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session is not active",
        )

    await helpers.revoke_session_and_refresh_token(
        db=db,
        user_id=payload["user"].id,
        session_id=str(session.id),
        jti=payload["payload"]["jti"],
    )

    return ResponseModel(
        success=True,
        status=status.HTTP_200_OK,
        message="Logged out succesfully",
    )


@router.post("/password-reset-request", response_model=ResponseModel)
async def request_password_reset(
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Request a password reset for a user.

    :param dependancies: The dependencies needed for the function.
    :type dependancies: CombinedDependencies
    :return: A ResponseModel object with a success message.
    :rtype: ResponseModel
    :raises HTTPException: If the user does not exist.
    """
    user_data = await get_user_by_email_or_id(
        db=dependancies.db,
        user_id=dependancies.payload["user"].id,
    )
    if user_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User does not exist",
        )
    reset_code = ResetCode.generate_reset_code()
    await ResetCode.add_reset_code(
        session=dependancies.db,
        user_id=str(user_data.id),
        code=reset_code,
    )
    ResetCode.send_reset_code(
        email=(user_data.email),
        name=(user_data.name),
        code=reset_code,
    )

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        message="Password reset code has been sent to your email",
    )


@router.post("/reset-password", response_model=ResponseModel)
async def reset_password(
    form_data: ResetPasswordAcceptRequest,
    background_tasks: BackgroundTasks,
    payload: Dict[str, Any] = Depends(verify_and_return_token),
    db: AsyncSession = Depends(get_db_session),
) -> ResponseModel:
    """
    Reset the user's password after validating the reset code.

    :param form_data: The form data containing the user's email,
                        new password, and reset code.
    :type form_data: ResetPasswordAcceptRequest
    :param background_tasks: Background tasks for performing operations
                            outside the request-response cycle.
    :type background_tasks: BackgroundTasks
    :param payload: The payload.
    :type payload: Dict[str, Any]
    :param db: The database session.
    :type db: AsyncSession
    :return: A response model containing the status, user data, tokens,
            and success message.
    :rtype: ResponseModel
    :raises HTTPException: If the user does not exist.
    """
    if payload["user"].provider != settings.domain:
        raise HTTPException(
            detail=f"Cannot reset passowrd for {payload['user'].provider}",
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    data = await helpers.reset_user_password(
        db,
        payload["user"].id,
        form_data.code,
        form_data.password,
        background_tasks,
    )

    if data:
        await revoke_token_from_db(db=db, jti=payload["payload"]["jti"])

    return ResponseModel(
        status=status.HTTP_200_OK,
        success=True,
        data=UserOut(**data).model_dump(),
        message="Password reset successfully",
    )
