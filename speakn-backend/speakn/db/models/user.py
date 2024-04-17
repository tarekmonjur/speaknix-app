import uuid
from datetime import datetime
from typing import Any, Dict, Optional, Tuple

import stripe
from fastapi import HTTPException, status
from passlib.context import CryptContext
from pydantic import BaseModel, ValidationError
from sqlalchemy import Boolean, DateTime, String
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import Mapped, mapped_column, relationship, selectinload

from speakn.db.base import Base
from speakn.db.crud.character_usage import (
    get_character_usage_for_current_subscription,
    manage_character_consumption,
)
from speakn.db.crud.user_subscription import get_user_active_subscription
from speakn.db.exceptions import (
    DatabaseError,
    UserAlreadyExists,
    UserNotFoundError,
    handle_errors,
)
from speakn.db.models.character_usage import CharacterUsage
from speakn.db.models.credentials_validator import EmailModel, PasswordModel
from speakn.db.models.user_subscription import UserSubscription
from speakn.services.payments.customers import StripeCustomerHandler
from speakn.services.payments.models import CustomerModel
from speakn.services.payments.products import StripeProductHandler
from speakn.services.payments.utils.db_helpers import (
    update_subscription_and_character_usage,
)
from speakn.services.payments.utils.subscription_constants import (
    FreePlanDetails,
    SubscriptionStatus,
    get_free_plan_data,
)
from speakn.settings import settings
from speakn.static.crypto_helpers import decrypt_content, encrypt_content
from speakn.web.api.exceptions import (
    CharacterUsageNotFoundError,
    SubscriptionInactiveError,
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
ID_LENGTH = 36


class User(Base):
    """
    User model for the database.

    Contains id, email, hashed password, refresh token,
    token expiration date, and created at date as attributes.

    :param id: Unique identifier for the user.
    :type id: String
    :param email: Email of the user.
    :type email: String
    :param _password: Hashed password of the user.
    :type _password: String
    :param created_at: Date when the user was created.
    :type created_at: DateTime
    :param updated_at: Date when the user was last updated.
    :type updated_at: DateTime
    :param last_login: Date when the user last logged in.
    :type last_login: DateTime
    :param is_active: Whether the user is active or not.
    :type is_active: Boolean
    :param full_name: Full name of the user.
    :type full_name: String
    :param history: Voice history of the user.
    :type History: History
    :param voice: Voices of the user.
    :type voice: Voice
    :param user_sessions: User sessions of the user.
    :type user_sessions: UserSession
    :param refresh_tokens: Refresh Token of the user.
    :type refresh_tokens: RefreshToken
    :param reset_codes: Password reset code for the user.
    :type reset_codes: ResetCode.
    """

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(
        String(ID_LENGTH),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
    )
    email: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)
    __password: Mapped[str] = mapped_column(  # noqa: WPS112
        "password",
        String,
        nullable=True,
    )  # noqa: WPS112
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )
    last_login: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=True,
        default=datetime.utcnow,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    last_logged_in_device_uuid: Mapped[str] = mapped_column(String, nullable=True)
    stripe_customer_id: Mapped[str] = mapped_column(String, nullable=True, unique=True)

    name: Mapped[str] = mapped_column(String, nullable=True)
    profile_pic_url: Mapped[str] = mapped_column(String, nullable=True)
    encrypted_role: Mapped[str] = mapped_column(
        "encrypted_role",
        String,
        nullable=False,
        default=encrypt_content("user"),  # default encrypted role is 'user'
    )
    provider: Mapped[str] = mapped_column(
        String,
        nullable=False,
        default=settings.domain,
    )

    device_data = relationship(
        "DeviceData",
        uselist=False,
        back_populates="user",
        cascade="all, delete-orphan",
    )
    history = relationship(
        "History",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    voice = relationship("Voice", back_populates="user", cascade="all, delete-orphan")
    user_session = relationship(
        "UserSession",
        uselist=False,
        back_populates="user",
        cascade="all, delete-orphan",
    )
    refresh_token = relationship(
        "RefreshToken",
        uselist=False,
        back_populates="user",
        cascade="all, delete-orphan",
    )
    reset_code = relationship(
        "ResetCode",
        uselist=True,
        back_populates="user",
        cascade="all, delete-orphan",
    )
    character_usage = relationship(
        "CharacterUsage",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    subscriptions = relationship(
        "UserSubscription",
        back_populates="user",
        cascade="all, delete-orphan",
        foreign_keys=[UserSubscription.user_id],
    )
    messages = relationship(
        "UserMessage",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    @property
    def role(self) -> str:
        """
        Decrypt and return the user's role.

        :return: The decrypted role of the user.
        :rtype: str
        """
        return decrypt_content(self.encrypted_role)

    @role.setter
    def role(self, role: str) -> None:
        """
        Encrypt and set the user's role.

        :param role: The role to be encrypted and set.
        :type role: str
        """
        self.encrypted_role = encrypt_content(role)  # noqa: WPS601

    class Config:
        from_attributes = True
        model_config = {"protected_namespaces": ()}

    @property
    def password(self) -> str:
        """
        Retrieve hashed password.

        :return: The hashed password of the user.
        :rtype: str
        """
        return str(self.__password)  # noqa: WPS112, WPS601

    @password.setter
    def password(self, plain_password: str) -> None:
        """
        Set hashed password.

        :param plain_password: The plain text password to be hashed and set.
        :type plain_password: str
        """
        self.__password = pwd_context.hash(plain_password)  # noqa: WPS112, WPS601

    def not_logged_to_dict(self) -> dict[str, Any]:
        """
        Convert User object to a dictionary.

        :return: A dictionary representation of the User object.
        :rtype: dict
        """
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "profile_pic_url": self.profile_pic_url,
        }

    def to_dict(self) -> dict[str, Any]:
        """
        Convert User object to a dictionary.

        :return: A dictionary representation of the User object.
        :rtype: dict
        """
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "profile_pic_url": self.profile_pic_url,
            "role": self.role,
            "provider": self.provider,
            "stripe_customer_id": self.stripe_customer_id,
            "is_active": self.is_active,
            "encrypted_role": self.encrypted_role,
        }


class UserData(BaseModel):
    """
    Represents a user's data.

    :param id: The user's ID.
    :type id: str
    :param email: The user's email address.
    :type email: str
    :param password: The user's password.
    :type password: str
    :param name: The user's name.
    :type name: str
    """

    id: str
    email: str
    password: str
    name: str


class UserDataProvider(BaseModel):
    """
    Represents a user data provider.

    :param id: The ID of the user data provider.
    :type id: str
    :param email: The email address associated with the user data provider.
    :type email: str
    :param name: The name of the user data provider (optional).
    :type name: str, optional
    :param provider: The provider of the user data provider.
    :type provider: str
    :param is_google_account: Whether the user data provider is a Google account.
    :type is_google_account: bool
    :param profile_pic_url: The URL of the user's profile picture (optional).
    :type profile_pic_url: str, optional
    """

    id: str
    email: str
    name: Optional[str]
    provider: str
    is_google_account: bool
    profile_pic_url: Optional[str]


async def check_existing_user(db: AsyncSession, email: str) -> bool:
    """
    Check if a user with the given email already exists in the database.

    :param db: AsyncSession object representing the database session.
    :param email: The email address to check.
    :return: True if a user with the given email already exists
             in the database.
    :rtype: bool
    :raises UserAlreadyExists: If a user with the given email already exists.
    """
    existing_user = await get_user_by_email_or_id(db, email)
    if existing_user:
        raise UserAlreadyExists()
    return True


def create_email_model(email: str) -> EmailModel:
    """
    Creates an EmailModel instance.

    :param email: The email address to create the EmailModel with.
    :type email: str
    :return: The EmailModel instance.
    :rtype: EmailModel
    """
    return EmailModel(email=email)


def create_password_model(password: str) -> PasswordModel:
    """
    Creates an PasswordModel instance.

    :param password: The password to create the PasswordModel with.
    :type password: str
    :return: The PasswordModel instance.
    :rtype: PasswordModel
    """
    return PasswordModel(password=password)


async def create_user_with_credentials(
    db: AsyncSession,
    user_data: UserDataProvider | UserData,
) -> User:
    """
    Create a new user with credentials.

    :param db: AsyncSession object representing the database session.
    :param user_data: UserDataProvider or UserData object containing user data.
    :return: User object representing the newly created user.
    """
    if isinstance(user_data, UserDataProvider):
        user = User(
            id=user_data.id,
            email=user_data.email,
            name=user_data.name,
            provider=user_data.provider,
            profile_pic_url=user_data.profile_pic_url,
        )
        db.add(user)
    else:
        user = User(
            id=user_data.id,
            email=user_data.email,
            name=user_data.name,
            password=user_data.password,
        )
        db.add(user)
    await db.commit()
    return user


async def assign_stripe_customer_id(
    db: AsyncSession,
    user: User,
) -> None:
    """
    Assigns a Stripe customer ID to a user.

    :param db: AsyncSession object representing the database session.
    :param user: User object representing the user to assign the
                 Stripe customer ID to.
    """
    stripe_customer = StripeCustomerHandler.create_customer(
        CustomerModel(
            email=user.email,
            name=user.name,
            metadata={"user_id": user.id},
        ),
    )

    if stripe_customer:
        user.stripe_customer_id = stripe_customer.id
        await db.commit()


async def setup_free_plan_for_user(
    db: AsyncSession,
    user: User,
    user_data: UserData | UserDataProvider,
) -> None:
    """
    Setup free plan for a user.

    :param db: Database session.
    :param user: User object.
    :param user_data: User data object.
    """
    free_plan = get_free_plan_data(str(user.id))

    if free_plan:
        user_subscription_data = free_plan
    else:
        user_subscription_data = UserSubscription(
            voice_limit=FreePlanDetails.voice_limit,
            character_limit=FreePlanDetails.character_limit,
            models_allowed=FreePlanDetails.models_allowed,
            plan_name=FreePlanDetails.plan_name,
            status=FreePlanDetails.status,
            stripe_product_id=FreePlanDetails.stripe_product_id,
            user_id=user_data.id,
            start_date=FreePlanDetails.start_date,
            end_date=FreePlanDetails.end_date,
        )

    character_usage = CharacterUsage(
        user_id=user_data.id,
        characters_used=0,
        character_limit=user_subscription_data.character_limit,
        start_date=user_subscription_data.start_date,
        end_date=user_subscription_data.end_date,
    )

    await update_subscription_and_character_usage(
        db,
        user_subscription_data,
        character_usage,
    )


async def create_user_common(
    db: AsyncSession,
    user_data: UserData | UserDataProvider,
) -> User:
    """
    Common user creation logic for both regular and Google users.

    :param db: AsyncSession object representing the database session
    :param user_data: UserData or UserDataProvider object representing the user data
    :return: User object representing the newly created user
    """
    await check_existing_user(db=db, email=user_data.email)
    if isinstance(user_data, UserDataProvider):
        create_email_model(email=user_data.email)  # Only for Google users
    user = await create_user_with_credentials(db=db, user_data=user_data)
    await assign_stripe_customer_id(db=db, user=user)
    await setup_free_plan_for_user(db=db, user=user, user_data=user_data)
    return user


async def create_user(db: AsyncSession, user_data: UserData) -> User:
    """
    Create a new user with Google authentication.

    :param db: AsyncSession object representing the database session.
    :param user_data: UserData object containing user data.
    :return: User object representing the newly created user.
    :raises IntegrityError: If there is an error.
    :raises SQLAlchemyError: If there is an error.
    :raises ValidationError: If there is an error.
    """
    try:
        return await create_user_common(db, user_data)
    except (IntegrityError, SQLAlchemyError, ValidationError) as err:
        await handle_errors(err)
        await db.rollback()
        raise err


async def create_google_user(db: AsyncSession, user_data: UserDataProvider) -> User:
    """
    Create a new user with Google authentication.

    :param db: AsyncSession object representing the database session.
    :param user_data: UserDataProvider object containing user data.
    :return: User object representing the newly created user.
    :raises IntegrityError: If there is an error.
    :raises SQLAlchemyError: If there is an error.
    :raises ValidationError: If there is an error.
    """
    try:
        return await create_user_common(db, user_data)
    except (IntegrityError, SQLAlchemyError, ValidationError) as err:
        await handle_errors(err)
        await db.rollback()
        raise err


async def get_user_by_email_or_id(
    db: AsyncSession,
    email: Optional[str] = None,
    user_id: Optional[str] = None,
) -> Optional[User]:
    """
    Retrieve a user from the database by email or ID.

    :param db: AsyncSession instance representing the database session.
    :param email: Optional email address of the user to retrieve.
    :param user_id: Optional ID of the user to retrieve.
    :return: Optional[User] instance representing the retrieved user,
             or None if no user was found.
    :raises DatabaseError: If an error occurs while retrieving the
                           user from the database.
    """
    try:
        base_query = select(User).options(
            selectinload(User.subscriptions),
            selectinload(User.subscriptions).selectinload(
                UserSubscription.character_usage,
            ),
        )

        if user_id:
            base_query = base_query.where(User.id == user_id)
        elif email:
            base_query = base_query.where(User.email == email)

        result = await db.execute(base_query)
        return result.scalars().first()
    except SQLAlchemyError as err:
        raise DatabaseError(f"Failed to get user: {err}")


async def get_user_by_id(db: AsyncSession, user_id: str) -> User:
    """
    Get a user by ID.

    :param db: Database session.
    :param user_id: User ID to filter by.
    :return: The User object if found.
    :raises UserNotFoundError: If the user is not found.
    :raises DatabaseError: If any other database error occurs.
    """
    try:
        query = select(User).where(User.id == user_id)
        result = await db.execute(query)
        users_list = result.scalars().all()
        if not users_list:
            raise UserNotFoundError()
        return users_list[0]
    except SQLAlchemyError as err:
        raise DatabaseError(f"Failed to get user: {err}")


async def get_user_by_customer_id(db: AsyncSession, customer_id: str) -> User:
    """
    Get a user by their Stripe customer ID.

    :param db: AsyncSession object representing the database session.
    :param customer_id: The Stripe customer ID of the user to retrieve.
    :return: The User object corresponding to the given Stripe customer ID.
    :raises UserNotFoundError: If no user with the given
                               Stripe customer ID is found.
    :raises DatabaseError: If there is an error while querying the database.
    """
    try:
        query = select(User).where(User.stripe_customer_id == customer_id)
        result = await db.execute(query)
        user = result.scalar_one()
        if not user:
            raise UserNotFoundError()
        return user
    except SQLAlchemyError as err:
        raise DatabaseError(f"Failed to get user: {err}")


async def update_user(
    db: AsyncSession,
    user_id: str,
    update_data: Dict[str, Any],
) -> User:
    """
    Update user information in the database.

    :param db: Database session.
    :param user_id: ID of the user to update.
    :param update_data: Dictionary containing column names and their
                        corresponding values to update.
    :return: The updated User object.
    :raises UserNotFoundError: If the user is not found.
    """
    user = await get_user_by_id(db, user_id=user_id)
    if user is None:
        raise UserNotFoundError()

    # Iterate through the update_data dictionary and update the corresponding attributes
    for column, value in update_data.items():
        if hasattr(User, column):  # noqa: WPS421
            setattr(user, column, value)

    await db.commit()
    return user


async def delete_user(db: AsyncSession, user_id: str) -> bool:
    """
    Delete a user.

    :param db: Database session.
    :param user_id: ID of the user to delete.
    :return: True if deletion was successful, False otherwise.
    :raises UserNotFoundError: If the user is not found.
    """
    user = await get_user_by_id(db, user_id)
    if user is None:
        raise UserNotFoundError()

    user.is_active = False
    await db.commit()
    return True


async def fetch_user_subscription_and_usage(
    db: AsyncSession,
    user_id: str,
    subscription_status: str,
) -> Tuple[UserSubscription, CharacterUsage]:
    """
    Fetches the active subscription and character usage data for a given user.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The ID of the user.
    :type user_id: str
    :param subscription_status: The status of the subscription to fetch.
    :type subscription_status: str
    :return: A tuple containing the user's subscription and character usage data.
    :rtype: Tuple[UserSubscription, CharacterUsage]
    :raises SubscriptionInactiveError: If the user has no active subscription.
    :raises CharacterUsageNotFoundError: If the user has no character usage data.
    """
    user_subscription = await get_user_active_subscription(
        db=db,
        user_id=user_id,
        subscription_status=subscription_status,
    )
    if not user_subscription:
        raise SubscriptionInactiveError("User has no subscription data.")

    char_usage = await get_character_usage_for_current_subscription(
        db=db,
        user_subscription=user_subscription,
    )
    if not char_usage:
        raise CharacterUsageNotFoundError("User has no character usage data.")

    return user_subscription, char_usage


async def validate_user_customer_id(db: AsyncSession, customer_id: str) -> bool:
    """
    Validates if a user exists in the database and has a valid Stripe customer ID.

    :param db: AsyncSession object representing the database session.
    :type db: AsyncSession
    :param customer_id: The Stripe customer ID to validate.
    :type customer_id: str
    :raises HTTPException: If the customer is not found on Stripe
                           or if there is a server error.
    :return: True if the user exists in the database and has a
             valid Stripe customer ID.
    :rtype: bool
    """
    user = await get_user_by_customer_id(db=db, customer_id=customer_id)
    try:
        stripe_customer = StripeCustomerHandler.retrieve_customer(
            str(user.stripe_customer_id),
        )
        if not stripe_customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found on Stripe",
            )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )
    return True


def validate_subscription_status(user_subscription: UserSubscription) -> bool:
    """
    Validates the subscription status of a user.

    :param user_subscription: The subscription status of the user.
    :type user_subscription: UserSubscription
    :raises HTTPException: If the subscription status is not
                           'active' or 'free'.
    :return: True if the subscription status is valid.
    :rtype: bool
    """
    valid_statuses = {SubscriptionStatus.ACTIVE, SubscriptionStatus.FREE}
    if user_subscription.status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid subscription status",
        )
    return True


def retrieve_and_check_product(product_id: str) -> stripe.Product:
    """
    Retrieve and check the existence of a Stripe product by its ID.

    :param product_id: The ID of the product to retrieve.
    :type product_id: str
    :return: The retrieved Stripe product.
    :rtype: stripe.Product
    """
    product = StripeProductHandler.retrieve_product(product_id=product_id)
    if not product:
        raise_product_not_found_exception()
    return product


def raise_product_not_found_exception():
    """
    Raises an HTTPException for product was not found.

    :raises HTTPException:  If the product was not found.
    """
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Product not found",
    )


def validate_product_for_subscription(
    product: stripe.Product,
    user_subscription: UserSubscription,
    product_id: str,
):
    """
    Validates a product for subscription.

    :param product: The Stripe product to validate.
    :type product: stripe.Product
    :param user_subscription: The user's subscription to validate against.
    :type user_subscription: UserSubscription
    :param product_id: The ID of the product to validate.
    :type product_id: str
    :raises: FreePlanException if the product is a free plan.
    :raises: MismatchedProductIDException if the product ID does not match
             the user's subscription.
    """
    if is_free_plan(product):
        raise_free_plan_exception()

    if product_id_mismatch(product_id, user_subscription):
        raise_mismatched_product_id_exception()


def is_free_plan(product: stripe.Product) -> bool:
    """
    Check if a given Stripe product is a free plan.

    :param product: The Stripe product to check.
    :type product: stripe.Product
    :return: True if the product is a free plan, False otherwise.
    :rtype: bool
    """
    return (
        product["name"] == "Free Plan" or product["default_price"]["unit_amount"] == 0
    )


def raise_free_plan_exception():
    """
    Raises an HTTPException for subscription towards Free Plan.

    :raises HTTPException: If user tries to subscribe to a Free Plan.
    """
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="You cannot subscribe to a Free Plan.",
    )


def product_id_mismatch(product_id: str, user_subscription: UserSubscription) -> bool:
    """
    Check if the product ID mismatches with the user's subscription's Stripe product ID.

    :param product_id: The product ID to check.
    :type product_id: str
    :param user_subscription: The user's subscription.
    :type user_subscription: UserSubscription
    :return: True if the product ID mismatches with the user's
             subscription's Stripe product ID, False otherwise.
    :rtype: bool
    """
    return product_id != user_subscription.stripe_product_id


def raise_mismatched_product_id_exception():
    """
    Raises an HTTPException for "Mismatched product ID".

    :raises HTTPException: If the product ID mismatches with the user's
    """
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Mismatched product ID",
    )


def validate_product_id_with_subscription(
    product_id: str,
    user_subscription: UserSubscription,
    product_validation: bool,
) -> stripe.Product:
    """
    Validates a product ID with a user's subscription.

    :param product_id: The ID of the product to validate.
    :type product_id: str
    :param user_subscription: The user's subscription.
    :type user_subscription: UserSubscription
    :param product_validation: Whether to validate the product for subscription.
    :type product_validation: bool
    :return: The validated product.
    :rtype: stripe.Product
    """
    product = retrieve_and_check_product(product_id)
    if product_validation:
        validate_product_for_subscription(product, user_subscription, product_id)
    return product


async def validate_user_and_product(
    db: AsyncSession,
    user_id: str,
    customer_id: str,
    product_id: str,
    product_validation: bool,
) -> Tuple[UserSubscription, CharacterUsage, stripe.Product]:
    """
    Validates a user, customer, and product.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The ID of the user.
    :type user_id: str
    :param customer_id: The ID of the customer.
    :type customer_id: str
    :param product_id: The ID of the product.
    :type product_id: str
    :param product_validation: Whether to validate the product.
    :type product_validation: bool
    :return: A tuple containing the user's subscription, character usage, and product.
    :rtype: Tuple[UserSubscription, CharacterUsage, stripe.Product]
    :raises HTTPException: If an HTTP error occurs.
    :raises HTTPException: If a database error occurs.
    :raises HTTPException: If an unexpected error occurs.
    """
    try:
        await validate_user_customer_id(db, customer_id)
        user_subscription, char_usage = await fetch_user_subscription_and_usage(
            db=db,
            user_id=user_id,
            subscription_status=SubscriptionStatus.ACTIVE,
        )
        validate_subscription_status(user_subscription)
        product = validate_product_id_with_subscription(
            product_id,
            user_subscription,
            product_validation,
        )
    except SQLAlchemyError as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="A database error occurred.",
        ) from err
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred.",
        ) from err

    return user_subscription, char_usage, product


async def verify_user_subscription_for_tts(
    db: AsyncSession,
    user_id: str,
    model_id: str,
    new_characters: int,
) -> bool:
    """
    Verifies if the user has an active subscription for using TTS.

    This function checks if the user's subscription includes access to a
    specific TTS model and manages the character consumption associated with
    using that model.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The ID of the user whose subscription is to be verified.
    :type user_id: str
    :param model_id: The ID of the TTS model to be accessed.
    :type model_id: str
    :param new_characters: The number of characters to be consumed.
    :type new_characters: int
    :return: True if the subscription is valid and the character consumption
             is managed; otherwise, relevant exceptions are raised.
    :rtype: bool
    """
    user_subscription = await get_and_verify_subscription(db, user_id)
    verify_model_access(model_id, user_subscription)
    await manage_character_consumption(
        db=db,
        user_subscription=user_subscription,
        new_characters=new_characters,
    )
    return True


async def get_and_verify_subscription(
    db: AsyncSession,
    user_id: str,
) -> UserSubscription:
    """
    Helper function to get and verify the user's active subscription.

    :param db: The database session.
    :type db: AsyncSession
    :param user_id: The user's ID.
    :type user_id: str
    :return: The user's active subscription.
    :rtype: UserSubscription
    :raises SubscriptionInactiveError: If the subscription is
                                       not active or not found.
    """
    subscription = await get_user_active_subscription(
        db=db,
        user_id=user_id,
        subscription_status=SubscriptionStatus.ACTIVE,
    )
    if not subscription:
        raise SubscriptionInactiveError("User has no subscription data.")
    return subscription


def verify_model_access(model_id: str, user_subscription: UserSubscription) -> None:
    """
    Helper function to verify if a TTS model is accessible by the user's subscription.

    :param model_id: The ID of the TTS model to be accessed.
    :type model_id: str
    :param user_subscription: The user's active subscription.
    :type user_subscription: UserSubscription
    :raises HTTPException: If the model is not included in the
                           user's subscription.
    """
    models_allowed = [
        model.strip() for model in user_subscription.models_allowed.split(",")
    ]
    if model_id not in models_allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The model is not accessible in your subscription tier.",
        )
