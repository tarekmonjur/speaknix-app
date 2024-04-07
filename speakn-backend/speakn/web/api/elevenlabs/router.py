from fastapi.routing import APIRouter

from speakn.web.api.elevenlabs import history, models, samples, text_to_speech, voices

router = APIRouter()

router.include_router(text_to_speech.router)
router.include_router(voices.router)
router.include_router(history.router)
router.include_router(samples.router)
router.include_router(models.router)
