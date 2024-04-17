from pydantic import BaseModel


class AudioResponse(BaseModel):
    """
    This class represents a response model for the audio retrieval endpoint.

    Attributes:
        file_path: The path to the temporary audio file.
    """

    file_path: str


class DeleteResponse(BaseModel):
    """
    This class represents a response model for the sample deletion endpoint.

    Attributes:
        message: A message indicating the outcome of the deletion process.
    """

    message: str
