import openai
from fastapi import APIRouter, Depends, HTTPException, status

from speakn.db.models.user_messages import UserMessage
from speakn.db.schemas.prompt_schema import Prompt
from speakn.settings import settings
from speakn.web.api.dependancies import CombinedDependencies, get_combined_dependencies
from speakn.web.api.schemas import ResponseModel

openai.api_key = settings.openai_api_key

router = APIRouter(
    prefix="/llm",
    tags=["llm"],
)

SUB_STR = " Make sure to generate the response in less than 300 characters."


@router.post("/chat-completion-gpt", response_model=ResponseModel)
async def chat_completion_gpt(
    prompt: Prompt,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Get the chat completion from OpenAI.

    :param prompt: The prompt.
    :type prompt: Prompt
    :param dependancies: The dependencies.
    :type dependancies: CombinedDependencies
    :return: The response model containing the chat completion.
    :rtype: ResponseModel
    :raises HTTPException: If the type is invalid.
    """
    try:
        messages = [
            {
                "role": "system",
                "content": "You are a very creative writer. Whatever you write will be less than 300 characters. Your creativity in whatever the prompt is given will be phenomenal",  # noqa: E501
            },
            {
                "role": "user",
                "content": prompt.prompt + SUB_STR,
            },
        ]
        completion = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,  # type: ignore
        )

        gpt_response = completion.choices[0].message.content

        await UserMessage.add_user_message(
            db=dependancies.db,
            user_id=dependancies.payload["user"].id,
            role="user",
            content=prompt.prompt,
        )
        await UserMessage.add_user_message(
            db=dependancies.db,
            user_id=dependancies.payload["user"].id,
            role="assistant",
            content=gpt_response,  # type: ignore
        )

        return ResponseModel(
            data={"content": gpt_response},
            message="Successfully retrieved response",
            status=status.HTTP_200_OK,
            success=True,
        )
    except Exception as err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(err))


@router.get("/models", response_model=ResponseModel)
async def list_engines(
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    List all engines.

    :param dependancies: The dependencies.
    :type dependancies: CombinedDependencies
    :return: The response model containing the engines.
    :rtype: ResponseModel
    :raises HTTPException: If there is an error listing the engines.
    """
    try:
        response = openai.models.list()
        return ResponseModel(
            data={"models": response.data},
            message="Successfully retrieved engines",
            status=status.HTTP_200_OK,
            success=True,
        )
    except Exception as err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(err))


@router.get("/models/{model_id}")
async def get_engine(
    model_id: str,
    dependancies: CombinedDependencies = Depends(get_combined_dependencies),
) -> ResponseModel:
    """
    Get an engine by ID.

    :param dependancies: The dependencies.
    :type dependancies: CombinedDependencies
    :param model_id: The ID of the model.
    :return: The engine.
    :raises HTTPException: If there is an error getting the engine.
    """
    try:
        response = openai.models.retrieve(model_id)
        return ResponseModel(
            data=response.model_dump(),
            message=f"Successfully retrieved engine {response.id}",
            status=status.HTTP_200_OK,
            success=True,
        )
    except Exception as err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(err))
