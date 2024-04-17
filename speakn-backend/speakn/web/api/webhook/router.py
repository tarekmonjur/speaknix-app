import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, status
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from speakn.db.dependencies import get_db_session
from speakn.services.redis.dependency import get_redis_pool
from speakn.settings import settings
from speakn.web.api.schemas import ResponseModel
from speakn.web.api.webhook.helpers import handle_event

router = APIRouter(
    prefix="/webhook",
    tags=["Webhooks"],
)


async def verify_stripe_signature(request: Request) -> stripe.Event:
    """
    Verify the signature of a Stripe webhook event.

    :param request: The incoming request object.
    :type request: Request
    :return: The verified Stripe event.
    :rtype: stripe.Event
    :raises HTTPException: If the signature is not provided,
            the payload is invalid, or the signature is invalid.
    """
    signature = request.headers.get("stripe-signature")

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Signature not provided",
        )

    body = await request.body()

    try:
        return stripe.Webhook.construct_event(
            payload=body,
            sig_header=signature,
            secret=settings.stripe_signing_secret,
        )

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payload",
        )
    except stripe.error.SignatureVerificationError:  # type: ignore
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid signature",
        )


@router.post("/stripe")
async def stripe_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db_session),
    redis: Redis = Depends(get_redis_pool),
    event: stripe.Event = Depends(verify_stripe_signature),
) -> ResponseModel:
    """
    Handle Stripe webhook events.

    :param request: FastAPI request object.
    :param db: AsyncSession object.
    :param redis: Redis object.
    :param event: Stripe event object.
    :return: ResponseModel object indicating success or failure.
    :raises HTTPException: If there's an issue handling the event.
    """
    try:
        await handle_event(event.type, db, redis, event)
        return ResponseModel(
            status=status.HTTP_200_OK,
            success=True,
            message="Webhook received successfully",
        )
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(err),
        )
