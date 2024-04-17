import uuid
from datetime import datetime, timedelta
from typing import Any, Dict, Optional, Tuple

import jwt
from fastapi import BackgroundTasks, HTTPException, status
from firebase_admin import auth
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.crud.refresh_token import add_or_update_refresh_token
from speakn.db.crud.revoked_token import is_token_revoked, revoke_token_from_db
from speakn.db.exceptions import UserAlreadyExists
from speakn.db.models.reset_codes import ResetCode
from speakn.db.models.user import (
    User,
    UserData,
    UserDataProvider,
    create_google_user,
    create_user,
    get_user_by_email_or_id,
    update_user,
)
from speakn.db.models.user_sessions import update_user_session
from speakn.db.models.verification_codes import VerificationCode
from speakn.settings import settings
from speakn.web.api.auth.schemas import FirebaseUser, UserCreate

ACCESS_TOKEN_MINUTES_TO_EXPIRE = 60
REFRESH_TOKEN_DAYS_TO_EXPIRE = 7
REFRESH_TOKEN_TYPE = "refresh"  # noqa: S105
ACCESS_TOKEN_TYPE = "access"  # noqa: S105
RESET_TOKEN_EXPIRE_MINUTES = 30
MAX_RESET_CODE_VALUE = 10000
AUTH_PROVIDERS = ["google.com"]


async def validate_authorization(authorization: Optional[str] = None) -> None:
    """
    Validate the authorization header.

    :param authorization: The value of the authorization header.
    :type authorization: Optional[str] = None
    :raises HTTPException: If the authorization header is missing.
    """
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Authorization header is missing.",
        )


async def validate_user(user_data: User, firebase_user: FirebaseUser) -> None:
    """
    Validate the user based on the provided user data and Firebase user.

    :param user_data: The user data to validate.
    :type user_data: User
    :param firebase_user: The Firebase user to compare with.
    :type firebase_user: FirebaseUser
    :raises HTTPException: If the user data is None or the provider
                           doesn't match with the user's registered provider.
    """
    if user_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User does not exist",
        )
    if user_data.provider != firebase_user.provider:
        detail = "The provider doesn't match with the user's registered provider"
        if user_data.provider == settings.domain:
            detail = "The user is registered with email and password. Try logging in!"
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
        )


async def verify_firebase_token(access_token: str) -> Tuple[Any, Any]:
    """
    Verifies a Firebase access token.

    :param access_token: The Firebase access token to verify.
    :type access_token: str
    :return: A tuple containing the decoded token and sign-in provider.
    :rtype: Tuple[Any, Any]
    :raises HTTPException: If the Firebase token has been revoked,
                           is expired, or is invalid.
    """
    try:
        decoded_token = auth.verify_id_token(access_token, check_revoked=True)
        sign_in_provider = decoded_token["firebase"]["sign_in_provider"]
        return decoded_token, sign_in_provider
    except auth.RevokedIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Firebase token has been revoked.",
        )
    except auth.ExpiredIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Firebase token is expired.",
        )
    except auth.InvalidIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Firebase token.",
        )


async def get_user_info(access_token: str) -> FirebaseUser:
    """
    Retrieves user information from Firebase using the provided access token.

    :param access_token: The Firebase access token.
    :type access_token: str
    :return: A FirebaseUser object containing the user's email, uid,
             name, and provider.
    :rtype: FirebaseUser
    :raises HTTPException: If the Firebase user is not found.
    """
    decoded_token, provider_id = await verify_firebase_token(access_token)
    uid = decoded_token.get("uid")

    firebase_user = auth.get_user(uid)
    if not firebase_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Firebase user not found",
        )
    return FirebaseUser(
        email=firebase_user.email,
        uid=firebase_user.uid,
        name=firebase_user.display_name,
        provider=provider_id,
        profile_pic_url=firebase_user.photo_url,
    )


def create_access_token(data: Dict[str, Any]) -> Tuple[str, str]:
    """
    Create an access token.

    :param data: The data to encode into the token.
    :type data: Dict[str, Any]
    :return: The encoded JWT token.
    :rtype: str
    :raises HTTPException: If an exception occurs during encoding.
    """
    try:
        to_encode = data.copy()
        jti = uuid.uuid4().hex
        to_encode.update({"jti": jti})
        expires_delta = timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES,
        )
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(
                minutes=ACCESS_TOKEN_MINUTES_TO_EXPIRE,
            )
        to_encode.update(
            {
                "exp": expire,
                "token_type": ACCESS_TOKEN_TYPE,
            },
        )
        return (
            jwt.encode(
                to_encode,
                settings.secret_key,
                algorithm=settings.ALGORITHM,
            ),
            jti,
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


def create_refresh_token(data: Dict[str, Any]) -> str:
    """
    Create a refresh token with the given data.

    :param data: Data to encode into the token.
    :type data: Dict[str, Any]
    :return: The encoded JWT token.
    :rtype: str
    :raises HTTPException: If there's an error during encoding.
    """
    try:
        expires_delta = timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES)
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(
                days=REFRESH_TOKEN_DAYS_TO_EXPIRE,
            )
        to_encode.update({"exp": expire, "token_type": REFRESH_TOKEN_TYPE})
        return jwt.encode(
            to_encode,
            settings.secret_key,
            algorithm=settings.ALGORITHM,
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def reset_user_password(
    db: AsyncSession,
    user_id: str,
    code: str,
    new_password: str,
    background_tasks: BackgroundTasks,
) -> Dict[str, Any]:
    """
    Reset user password.

    :param db: AsyncSession object.
    :param user_id: User ID.
    :param code: Reset code.
    :param new_password: New password.
    :param background_tasks: BackgroundTasks object.
    :return: Dictionary containing access and refresh tokens.
    :raises HTTPException: If the reset code is expired or invalid.
    """
    try:
        user_data = await validate_reset_code(
            db=db,
            user_id=user_id,
            entered_code=code,
            is_validation=True,
        )
        user_data = await update_user(db, str(user_data.id), {"password": new_password})
        return await generate_tokens(db, user_data)
    except HTTPException as http_exc:
        if http_exc.status_code == status.HTTP_400_BAD_REQUEST:
            await handle_expired_or_invalid_code(db=db, user_id=user_id)
        raise http_exc


async def generate_tokens(db: AsyncSession, user_data: User) -> Dict[str, Any]:
    """
    Generate access and refresh tokens for a user and store/update the refresh token.

    :param db: The database session.
    :type db: AsyncSession
    :param user_data: The user data object containing user information.
    :type user_data: User
    :return: A dictionary containing user data and tokens.
    :rtype: Dict[str, Any]
    """
    access_token, refresh_token, jti = create_user_tokens(
        str(user_data.email),
        str(user_data.id),
        str(user_data.stripe_customer_id),
        str(user_data.encrypted_role),
    )

    token_expiration = datetime.utcnow() + timedelta(
        minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES,
    )

    refresh_token_updated = await add_or_update_refresh_token(
        db=db,
        user_id=str(user_data.id),
        refresh_token=refresh_token,
        expires_at=token_expiration,
        jti=jti,
    )

    return {
        "user": {
            "id": user_data.id,
            "name": user_data.name,
            "email": user_data.email,
            "created_at": user_data.created_at,
            "updated_at": user_data.updated_at,
            "stripe_customer_id": user_data.stripe_customer_id,
        },
        "token": {
            "access_token": access_token,
            "token_type": "bearer",
            "refresh_token": refresh_token_updated.refresh_token,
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


async def handle_expired_or_invalid_code(
    db: AsyncSession,
    user_id: str,
) -> None:
    """
    Handle expired or invalid reset code for a user.

    :param db: AsyncSession object for database connection
    :type db: AsyncSession
    :param user_id: ID of the user
    :type user_id: str
    :raises HTTPException: If user does not exist or reset code
                           is invalid/expired
    """
    user_data = await get_user_by_email_or_id(db=db, user_id=user_id)
    if user_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User does not exist",
        )

    reset_code = ResetCode.generate_reset_code()
    await ResetCode.add_reset_code(
        session=db,
        user_id=str(user_data.id),
        code=reset_code,
    )
    ResetCode.send_reset_code(
        email=(user_data.email),
        name=(user_data.name),
        code=reset_code,
    )

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=(
            "Reset code is invalid or expired. "
            "A new code has been sent to your email."
        ),
    )


async def validate_reset_code(
    db: AsyncSession,
    user_id: str,
    entered_code: str,
    is_validation: bool,
) -> User:
    """
    Validates the reset code entered by the user.

    :param db: AsyncSession object representing the database session
    :param user_id: str representing the user id
    :param entered_code: str representing the reset code entered by the user
    :param is_validation: bool representing whether the code is being
                          validated or not
    :return: User object representing the user data
    :raises HTTPException: if the user does not exist or the reset code is invalid
    """
    user_data = await get_user_by_email_or_id(db=db, user_id=user_id)

    if user_data is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User does not exist",
        )

    reset_code = await ResetCode.is_code_valid(
        session=db,
        user_id=str(user_data.id),
        code=entered_code,
        is_validation=is_validation,
    )

    if not reset_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset code has expired or invalid",
        )

    return user_data


def validate_token_type(token_type: str) -> None:
    """
    Validate the token type.

    :param token_type: The token type.
    :type token_type: str
    :raises HTTPException: If the token type is invalid.
    """
    if token_type != REFRESH_TOKEN_TYPE:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type: Refresh token required",
            headers={"WWW-Authenticate": "Bearer"},
        )


def validate_user_data(user_data: Dict[str, Any]) -> None:
    """
    Validate the user data.

    :param user_data: The user data.
    :type user_data: Dict[str, Any]
    :raises HTTPException: If the user data is invalid.
    """
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token: User data not found",
            headers={"WWW-Authenticate": "Bearer"},
        )


def validate_expiration(expiration: Optional[int]) -> None:
    """
    Validate the expiration.

    :param expiration: The expiration.
    :type expiration: Optional[int]
    :raises HTTPException: If the token is expired.
    """
    if expiration is not None:
        expiration_datetime = datetime.fromtimestamp(expiration)
        if expiration_datetime <= datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Expired refresh token",
                headers={"WWW-Authenticate": "Bearer"},
            )


async def validate_revocation(db: AsyncSession, jti: str) -> None:
    """
    Validate if the token has been revoked.

    :param db: Database session.
    :type db: AsyncSession
    :param jti: JWT token identifier.
    :type jti: str
    :raises HTTPException: If the token is revoked.
    """
    is_revoked = await is_token_revoked(
        db=db,
        jti=jti,
    )

    if is_revoked:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Revoked token",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def validate_refresh_token(
    db: AsyncSession,
    refresh_token: str,
) -> Tuple[Dict[str, Any], str]:
    """
    Validate a given refresh token and extract the email.

    :param db: Database session.
    :type db: AsyncSession
    :param refresh_token: The refresh token to be validated.
    :type refresh_token: str
    :return: The user data extracted from the token.
    :rtype: Dict[str, Any]
    :raises HTTPException: If the token is invalid or email is not found.
    """
    try:
        payload = jwt.decode(
            refresh_token,
            settings.secret_key,
            algorithms=[settings.ALGORITHM],
        )
        jti = payload.get("jti")
        validate_token_type(payload.get("token_type"))
        validate_user_data(payload.get("sub"))
        validate_expiration(payload.get("exp"))
        await validate_revocation(
            db=db,
            jti=jti,
        )
        return payload.get("sub"), jti

    except jwt.PyJWTError as err:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(err),
            headers={"WWW-Authenticate": "Bearer"},
        )


def create_user_tokens(
    email: str,
    user_id: str,
    stripe_customer_id: str,
    role: str,
) -> Tuple[str, str, str]:
    """
    Create access and refresh tokens for a user.

    :param email: The user's email address.
    :type email: str
    :param user_id: The user's unique identifier.
    :type user_id: str
    :param stripe_customer_id: The user's Stripe customer ID.
    :type stripe_customer_id: str
    :param role: The user's role.
    :type role: str
    :return: A tuple containing the access token, refresh token,
             and JTI.
    :rtype: Tuple[str, str, str]
    """
    token_data = {
        "email": email,
        "id": user_id,
        "stripe_customer_id": stripe_customer_id,
        "role": role,
    }

    access_token, jti = create_access_token(
        data={
            "sub": token_data,
        },
    )

    refresh_token = create_refresh_token(
        data={
            "sub": token_data,
            "jti": jti,
        },
    )

    return (
        access_token,
        refresh_token,
        jti,
    )


async def revoke_session_and_refresh_token(
    db: AsyncSession,
    user_id: str,
    jti: str,
    session_id: Optional[str] = None,
) -> None:
    """
    Revoke the user's session and refresh token.

    :param db: AsyncSession object representing the database session.
    :param user_id: The ID of the user whose session and refresh token
                    will be revoked.
    :param jti: The JTI (JWT ID) of the refresh token to be revoked.
    :param session_id: The ID of the session to be revoked. If None,
                       only the refresh token will be revoked.
    """
    if session_id:
        await update_user_session(
            db,
            {
                "session_id": session_id,
                "logged_out_at": datetime.utcnow(),
                "is_active": False,
            },
        )

    await add_or_update_refresh_token(
        db,
        user_id=user_id,
        refresh_token=None,
        expires_at=None,
        jti=None,
    )

    await revoke_token_from_db(db=db, jti=jti)


async def process_verification_code_registration(
    user: UserCreate,
    db: AsyncSession,
) -> Tuple[User, str, str, str]:
    """
    Process the registration of a new user with a verification code.

    :param user: The user to be registered.
    :type user: UserCreate
    :param db: The database session.
    :type db: AsyncSession
    :return: A tuple containing the newly created user, access token,
             refresh token, and JTI.
    :rtype: Tuple[User, str, str, str]
    """
    await validate_verification_code(
        db,
        user.email,
        user.verification_code if user.verification_code else "",
    )
    user_data = await create_and_store_new_user(db, user)
    access_token, refresh_token, jti = create_user_tokens(
        user.email,
        str(user_data.id),
        str(user_data.stripe_customer_id),
        str(user_data.encrypted_role),
    )
    return user_data, access_token, refresh_token, jti


async def process_new_registration(user: UserCreate, db: AsyncSession) -> bool:
    """
    Process a new user registration.

    By checking if the user already exists, generating a verification code,
    adding the verification code to the database, and sending the
    verification code to the user's email.

    :param user: The user to register.
    :type user: UserCreate
    :param db: The database session.
    :type db: AsyncSession
    :return: True if the registration was successful, False otherwise.
    :rtype: bool
    """
    await check_existing_user(db, user.email)
    verification_code = VerificationCode.generate_verification_code()
    await VerificationCode.add_verification_code(db, user.email, verification_code)
    # VerificationCode.send_verification_code(
    #     email=user.email,
    #     name=user.name,
    #     code=verification_code,
    # )
    return True


async def validate_verification_code(db: AsyncSession, email: str, code: str):
    """
    Validates the verification code for a given email.

    :param db: AsyncSession object for database connection
    :type db: AsyncSession
    :param email: Email address of the user
    :type email: str
    :param code: Verification code to be validated
    :type code: str
    :raises HTTPException: If the verification code is invalid
    """
    is_valid = await VerificationCode.is_code_valid(db, email, code)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code",
        )


async def create_and_store_new_user(db: AsyncSession, user: UserCreate) -> User:
    """
    Create a new user with the given user data and store it in the database.

    :param db: The database session to use.
    :type db: AsyncSession
    :param user: The user data to create the new user with.
    :type user: UserCreate
    :return: The newly created user.
    :rtype: User
    """
    user_id = str(uuid.uuid4())
    return await create_user(
        db=db,
        user_data=UserData(
            id=user_id,
            email=user.email,
            password=user.password,
            name=user.name,
        ),
    )


async def check_existing_user(db: AsyncSession, email: str):
    """
    Check if a user with the given email already exists in the database.

    :param db: AsyncSession: The database session.
    :param email: str: The email address to check.
    :raises UserAlreadyExists: If a user with the given email
                               already exists.
    """
    existing_user = await get_user_by_email_or_id(db, email)
    if existing_user:
        raise UserAlreadyExists()


async def process_user_data(db: AsyncSession, firebase_user: FirebaseUser) -> User:
    """
    Process user data received from Firebase authentication.

    :param db: AsyncSession object representing the database session.
    :param firebase_user: FirebaseUser object representing the user
                          data received from Firebase authentication.
    :return: User object representing the newly created user.
    :raises HTTPException: If an account with the same email already exists.
    """
    user_data = await get_user_by_email_or_id(db=db, email=firebase_user.email)
    if user_data and user_data.provider == settings.domain:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )
    return await create_google_user(
        db=db,
        user_data=UserDataProvider(
            id=firebase_user.uid,
            email=firebase_user.email,
            name=firebase_user.name,
            provider=firebase_user.provider,
            profile_pic_url=firebase_user.profile_pic_url,
            is_google_account=True,
        ),
    )


def get_token_from_authorization(authorization: str) -> str:
    """
    Extracts the token from the Authorization header.

    :param authorization: The Authorization header value.
    :type authorization: str
    :return: The token extracted from the Authorization header.
    :rtype: str
    """
    return authorization.split(" ")[1]


async def update_refresh_token_info(
    db: AsyncSession,
    user_id: str,
    refresh_token: str,
    jti: str,
):
    """
    Update the refresh token information for a given user in the database.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The ID of the user.
    :type user_id: str
    :param refresh_token: The refresh token to add or update.
    :type refresh_token: str
    :param jti: The JWT ID of the refresh token.
    :type jti: str
    """
    await add_or_update_refresh_token(
        db=db,
        user_id=user_id,
        refresh_token=refresh_token,
        expires_at=datetime.utcnow()
        + timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES),
        jti=jti,
    )
