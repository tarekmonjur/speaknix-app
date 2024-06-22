import json

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import JSONResponse

from speakn.db.crud.user_subscription import (
    commit_subscription_data,
    fetch_subscription_data_for_user,
    get_voice_count,
)
from speakn.services.payments.subscriptions import StripeSubscriptionHandler
from speakn.services.payments.utils.subscription_constants import FreePlanDetails
from speakn.web.api.dependancies import (
    CombinedDependencies,
    CustomJSONEncoder,
    get_combined_dependencies,
)
from speakn.web.api.exceptions import (
    CharacterUsageExceededError,
    SubscriptionInactiveError,
)
from speakn.web.api.payments.helpers import (
    create_checkout_session_link,
    create_customer_portal_session_link,
    create_subscription_session,
)
from speakn.web.api.payments.models import CheckoutData
from speakn.web.api.payments.utils import (
    construct_response,
    fetch_active_subscription,
    fetch_subscription_and_product,
)
from speakn.web.api.schemas import ResponseModel
from speakn.web.api.schemas import to_json_response as convert_to_json_response
from speakn.web.utils import rate_limiter

router = APIRouter(
    prefix="/payment",
    tags=["Payment"],
)


@router.post("/checkout-or-portal", response_model=ResponseModel)
async def checkout_or_portal(
    checkout_data: CheckoutData,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Create a checkout session or a customer portal session.

    :param checkout_data: The data required to create the checkout session.
    :type checkout_data: CheckoutData
    :param dependancies: The dependencies required to create the session.
    :type dependancies: CombinedDependencies
    :return: The session URL.
    :rtype: ResponseModel
    :raises HTTPException: If an error occurs while creating the session.
    """
    try:
        active_subscriptions = StripeSubscriptionHandler.list_subscriptions(
            customer_id=dependancies.payload["user"].stripe_customer_id,
        )["data"]
        has_active_subscription = any(
            sub for sub in active_subscriptions if sub["items"]["data"]
        )

        has_free_plan_product_id = (
            checkout_data.product_id
            and checkout_data.product_id == FreePlanDetails.stripe_product_id
        )

        if has_active_subscription or has_free_plan_product_id:
            session_link = await create_customer_portal_session_link(
                customer_id=dependancies.payload["user"].stripe_customer_id,
                return_url=checkout_data.success_url,
            )
        else:
            session_link = await create_checkout_session_link(
                product_id=checkout_data.product_id,
                customer_id=dependancies.payload["user"].stripe_customer_id,
                success_url=checkout_data.success_url,
                cancel_url=checkout_data.cancel_url,
            )

        return ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Session created successfully",
            data=session_link,
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )

@router.post("/create-subscription", response_model=ResponseModel)
async def checkout_or_portal(
    checkout_data: CheckoutData,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Create a checkout session or a customer portal session.

    :param checkout_data: The data required to create the checkout session.
    :type checkout_data: CheckoutData
    :param dependancies: The dependencies required to create the session.
    :type dependancies: CombinedDependencies
    :return: The session URL.
    :rtype: ResponseModel
    :raises HTTPException: If an error occurs while creating the session.
    """
    # try:
        # active_subscriptions = StripeSubscriptionHandler.list_subscriptions(
        #         customer_id=dependancies.payload["user"].stripe_customer_id,
        #     )["data"]
        # has_active_subscription = any(
        #     sub for sub in active_subscriptions if sub["items"]["data"]
        # )

        # if has_active_subscription:
        #     subscriptions = StripeSubscriptionHandler.get_subscription(active_subscriptions[0]['id'])
        #     if subscriptions.plan.product != checkout_data.product_id:
        #         subscriptions = await create_subscription_session(
        #                 product_id=checkout_data.product_id,
        #                 customer_id=dependancies.payload["user"].stripe_customer_id,
        #             )
        # else:
        #     subscriptions = await create_subscription_session(
        #             product_id=checkout_data.product_id,
        #             customer_id=dependancies.payload["user"].stripe_customer_id,
        #         )

    subscriptions = await create_subscription_session(
        product_id=checkout_data.product_id,
        customer_id=dependancies.payload["user"].stripe_customer_id,
    )

    return ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Session created successfully",
            data=subscriptions,
        )
    # except Exception as err:
    #     print(err)
    #     raise HTTPException(
    #         status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    #         detail=str(err),
    #     )

@router.post("/cancel-subscription", response_model=ResponseModel)
@rate_limiter.limit("2/minute")
async def cancel_stripe_subscription(
    request: Request,
    cancel_data: CheckoutData,
    dependencies: CombinedDependencies = Depends(get_combined_dependencies),
) -> JSONResponse:
    """
    Cancel a user's subscription.

    :param request: The incoming request.
    :type request: Request
    :param cancel_data: The data needed to cancel the subscription.
    :type cancel_data: CheckoutData
    :param dependencies: The dependencies needed to process the request.
    :type dependencies: CombinedDependencies
    :return: A JSON response indicating the status of the
             subscription cancellation.
    :rtype: JSONResponse
    :raises HTTPException: If there is an error processing the request.
    """
    try:
        user_subscription, char_usage, product = await fetch_subscription_and_product(
            dependencies,
            cancel_data.product_id,
            cancel_data.is_resume,
        )
        active_subscription = await fetch_active_subscription(
            dependencies,
            cancel_data.product_id,
        )
        voice_usage = await get_voice_count(
            db=dependencies.db,
            user_id=dependencies.payload["user"].id,
            voice_limit=user_subscription.voice_limit,
        )
        return await process_subscription_cancellation(
            char_usage,
            active_subscription,
            product,
            user_subscription,
            voice_usage,
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def process_subscription_cancellation(
    char_usage,
    active_subscription,
    product,
    user_subscription,
    voice_usage,
) -> JSONResponse:
    """
    Process the cancellation of a subscription.

    :param char_usage: The character usage information.
    :type char_usage: Any
    :param active_subscription: The active subscription information.
    :type active_subscription: Any
    :param product: The product information.
    :type product: Any
    :param user_subscription: The user subscription information.
    :type user_subscription: Any
    :param voice_usage: The voice usage information.
    :type voice_usage: Any
    :return: The JSON response containing the cancellation
             status and data.
    :rtype: JSONResponse
    :raises HTTPException: If there is no active subscription.
    """
    if not active_subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active subscription found for the user",
        )
    cancel_subscription = StripeSubscriptionHandler.cancel_subscription(
        active_subscription["id"],
    )

    return convert_to_json_response(
        ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Subscription will be canceled at the end of the billing period",
            data={
                "subscription": construct_response(
                    product,
                    user_subscription,
                    cancel_subscription,
                    char_usage,
                    voice_usage,
                ),
            },
        ),
    )


@router.post("/update-subscription", response_model=ResponseModel)
@rate_limiter.limit("2/minute")
async def update_subscription(
    request: Request,
    update_data: CheckoutData,
    dependencies: CombinedDependencies = Depends(get_combined_dependencies),
) -> JSONResponse:
    """
    Update user's subscription.

    :param request: The incoming request.
    :type request: Request
    :param update_data: The data to update the subscription.
    :type update_data: CheckoutData
    :param dependencies: The dependencies needed for the update.
    :type dependencies: CombinedDependencies
    :return: A JSON response with the updated subscription data.
    :rtype: JSONResponse
    :raises HTTPException: If there is an internal server error.
    """
    try:
        active_subscriptions = StripeSubscriptionHandler.list_subscriptions(
            customer_id=dependencies.payload["user"].stripe_customer_id,
        )["data"]
        if not any(sub for sub in active_subscriptions if sub["items"]["data"]):
            session_link = await create_checkout_session_link(
                product_id=update_data.product_id,
                customer_id=dependencies.payload["user"].stripe_customer_id,
                success_url=update_data.success_url,
                cancel_url=update_data.cancel_url,
            )
            return convert_to_json_response(
                ResponseModel(
                    status=status.HTTP_200_OK,
                    success=True,
                    message="Redirecting to checkout link...",
                    data=session_link,
                ),
            )
        cache_key = f'subscription-{dependencies.payload["user"].id}'  # noqa: WPS237
        updated_subscription = await handle_subscription_update(
            dependencies,
            update_data,
            cache_key,
        )
        voice_usage = await get_voice_count(
            db=dependencies.db,
            user_id=dependencies.payload["user"].id,
            voice_limit=int(
                updated_subscription["product"]["metadata"].get("voice_limit", 0),
            ),
        )
        return convert_to_json_response(
            ResponseModel(
                status=status.HTTP_200_OK,
                success=True,
                message="Subscription updated successfully",
                data={
                    "subscription": construct_response(
                        product=updated_subscription["product"],
                        user_subscription=updated_subscription["user_subscription"],
                        subscription=updated_subscription["stripe_subscription"],
                        character_usage=updated_subscription["char_usage"],
                        voice_usage=voice_usage,
                    ),
                },
            ),
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )


async def handle_subscription_update(
    dependencies: CombinedDependencies,
    update_data: CheckoutData,
    cache_key: str,
) -> dict:
    """
    Handle updating a user's subscription.

    :param dependencies: The dependencies object.
    :type dependencies: CombinedDependencies
    :param update_data: The data to update the subscription with.
    :type update_data: CheckoutData
    :param cache_key: The cache key to delete.
    :type cache_key: str
    :return: A dictionary containing the updated subscription,
             user subscription, character usage, and product.
    :rtype: dict
    :raises SubscriptionInactiveError: If the user does not have an
                                       active subscription.
    """
    user_subscription, char_usage, product = await fetch_subscription_and_product(
        dependencies,
        update_data.product_id,
        update_data.is_resume,
    )

    if update_data.is_resume:
        active_subscription = await fetch_active_subscription(
            dependencies,
            update_data.product_id,
        )
        if not active_subscription:
            raise SubscriptionInactiveError("User does not have an active subscription")
        updated_subscription = StripeSubscriptionHandler.resume_subscription(
            active_subscription["id"],
        )
    else:
        updated_subscription = StripeSubscriptionHandler.update_subscription(
            subscription_id=user_subscription.id,
            new_price_id=product["default_price"]["id"],
        )

    (
        user_subscription,
        char_usage,
    ) = await StripeSubscriptionHandler.process_and_update_subscription(
        user_id=dependencies.payload["user"].id,
        subscription=updated_subscription,
    )

    user_subscription, char_usage = await commit_subscription_data(
        db=dependencies.db,
        user_subscription=user_subscription,
        char_usage=char_usage,
    )

    await dependencies.redis.delete(cache_key)

    return {
        "stripe_subscription": updated_subscription,
        "user_subscription": user_subscription,
        "char_usage": char_usage,
        "product": product,
    }


@router.get("/subscription-details", response_model=ResponseModel)
async def get_user_subscription_details(
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Retrieve user's active subscription details including character usage.

    :param dependancies: The dependencies needed to process the request.
    :type dependancies: CombinedDependencies
    :return: ResponseModel object with the success status and subscription details.
    :rtype: ResponseModel
    :raises HTTPException: If there's an issue fetching the subscription details.
    """
    try:
        user_id = dependancies.payload["user"].id
        cache_key = f"subscription-{user_id}"
        subscription_data = await get_subscription_data(dependancies, cache_key)

        return ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Subscription details fetched successfully",
            data=subscription_data,
        )

    except (SubscriptionInactiveError, CharacterUsageExceededError) as err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(err),
        )


async def get_subscription_data(dependancies: CombinedDependencies, cache_key: str):
    """
    Retrieve subscription data from cache or fetch it from the server.

    :param dependancies: The combined dependencies object.
    :type dependancies: CombinedDependencies
    :param cache_key: The key used to store the subscription
                      data in the cache.
    :type cache_key: str
    :return: The subscription data.
    :rtype: dict
    """
    cached_data = await dependancies.redis.get(cache_key)
    if cached_data:
        subscription_data = json.loads(cached_data)
    else:
        subscription_data = await fetch_subscription_data(dependancies)
        await dependancies.redis.set(
            cache_key,
            json.dumps(subscription_data, cls=CustomJSONEncoder),
            ex=6,
        )
    return subscription_data


async def fetch_subscription_data(dependancies: CombinedDependencies):
    """
    Fetches subscription data for a user.

    :param dependancies: The combined dependencies object.
    :type dependancies: CombinedDependencies
    :return: The subscription data for the user.
    :rtype: SubscriptionData
    """
    return await fetch_subscription_data_for_user(
        dependancies.db,
        dependancies.payload["user"].id,
        dependancies.payload["user"].stripe_customer_id,
    )
