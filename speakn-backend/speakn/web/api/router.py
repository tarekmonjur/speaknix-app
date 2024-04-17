from fastapi.routing import APIRouter

from speakn.web.api import elevenlabs, labels, llm, monitoring, user
from speakn.web.api.auth import router as auth_router
from speakn.web.api.auth.tokens import router as token_router
from speakn.web.api.payments.router import router as payment_router
from speakn.web.api.products.router import router as products_router
from speakn.web.api.webhook.router import router as stripe_webhook_router

api_router = APIRouter()
api_router.include_router(monitoring.router)
api_router.include_router(labels.router)
api_router.include_router(elevenlabs.router)
api_router.include_router(user.router)
api_router.include_router(llm.router)
api_router.include_router(auth_router)
api_router.include_router(token_router)
api_router.include_router(payment_router)
api_router.include_router(stripe_webhook_router)
api_router.include_router(products_router)
