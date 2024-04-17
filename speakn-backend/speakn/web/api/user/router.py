from fastapi import APIRouter

from speakn.web.api.user import user_crud

router = APIRouter(prefix="/user", tags=["user"])


router.include_router(user_crud.router)
