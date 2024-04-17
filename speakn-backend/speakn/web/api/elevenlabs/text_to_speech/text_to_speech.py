from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from fastapi.responses import FileResponse

from speakn.db.crud.history import add_history_item, delete_history_from_redis
from speakn.db.models.history import History
from speakn.db.models.user import verify_user_subscription_for_tts
from speakn.settings import settings
from speakn.static.utils import clean_text
from speakn.web.api.dependancies import CombinedDependencies, get_combined_dependencies
from speakn.web.api.elevenlabs.helpers import cleanup_file, file_response_generator
from speakn.web.api.elevenlabs.text_to_speech.helpers import (
    fetch_and_save_audio,
    process_tts_request,
    update_user_subscription_redis,
)
from speakn.web.api.elevenlabs.text_to_speech.models import TTSSettings

xi_api_key = settings.xi_api_key

router = APIRouter(
    prefix="/elevenlabs",
    tags=["ElevenLabs text_to_speech"],
)


@router.post(
    "/v1/text-to-speech/{voice_id}",
    response_model=None,
    responses={
        200: {
            "description": "Audio file returned successfully.",
            "content": {"audio/mpeg": {}},
        },
        400: {"description": "Invalid request payload."},
        500: {"description": "Internal server error or text-to-speech request failed."},
    },
)
async def text_to_speech(
    voice_id: str,
    tts_settings: TTSSettings,
    background_tasks: BackgroundTasks,
    dependencies: CombinedDependencies = Depends(get_combined_dependencies),
) -> FileResponse:
    """
    Converts the given text to speech.

    :param voice_id: The ID of the voice to use for the text-to-speech conversion.
    :type voice_id: str
    :param tts_settings: The settings for the text-to-speech conversion.
    :type tts_settings: TTSSettings
    :param background_tasks: The background tasks to run during the text-to-speech
                             conversion.
    :type background_tasks: BackgroundTasks
    :param dependencies: The dependencies required for the text-to-speech conversion.
    :type dependencies: CombinedDependencies
    :return: The generated audio file as a response.
    :rtype: FileResponse
    :raises HTTPException: If there was a problem adding the history.
    :raises Exception: If there was an error during the text-to-speech conversion.
    """
    tts_settings.text = clean_text(tts_settings.text)
    new_characters = len(tts_settings.text)

    await verify_user_subscription_for_tts(
        db=dependencies.db,
        user_id=dependencies.payload["user"].id,
        new_characters=new_characters,
        model_id=tts_settings.voice_model_id,
    )

    try:
        tts_response = await process_tts_request(voice_id, tts_settings)

        history = await add_history_item(
            db=dependencies.db,
            history=History(
                history_item_id=tts_response["history_item_id"],
                user_id=dependencies.payload["user"].id,
                voice_id=voice_id,
                content_hash=tts_settings.text,
                model_id=tts_settings.voice_model_id,
                request_id=tts_response["request_id"],
            ),
        )

        if not history:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="There was a problem adding the history",
            )

        background_tasks.add_task(
            update_user_subscription_redis,
            dependencies.payload["user"].id,
            dependencies.redis,
            new_characters,
        )
        background_tasks.add_task(delete_history_from_redis, dependencies.redis)
        background_tasks.add_task(cleanup_file, tts_response["output_file_path"])
        return file_response_generator(
            content_type=tts_response["content_type"],
            output_file_path=tts_response["output_file_path"],
            history=history,
            characters_consumed=new_characters,
        )

    except Exception as err:
        await verify_user_subscription_for_tts(
            db=dependencies.db,
            user_id=dependencies.payload["user"].id,
            new_characters=-new_characters,
            model_id=tts_settings.voice_model_id,
        )
        raise err


@router.post("/v1/text-to-speech/{voice_id}/stream", response_model=None)
async def text_to_speech_stream(
    tts_settings: TTSSettings,
    voice_id: str = "21m00Tcm4TlvDq8ikWAM",
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> FileResponse:
    """
    Stream the audio conversion of given text.

    :param voice_id: Identifier for the desired voice.
    :param tts_settings: The TTS settings for voice conversion.
    :param dependancies: Combined dependencies object containing required resources.
    :return: Streaming audio file response.
    """
    (
        output_file_path,
        history_item_id,
        request_id,
        content_type,
    ) = await fetch_and_save_audio(
        voice_id,
        tts_settings,
    )

    return FileResponse(
        output_file_path,
        media_type="audio/mpeg",
        headers={"Content-Disposition": "attachment; filename=output_stream.mp3"},
    )
