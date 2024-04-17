from pydantic import BaseModel


class VoiceSettings(BaseModel):
    """Voice Settings."""

    stability: float = 0.5
    similarity_boost: float = 0.5
    style: int = 0
    use_speaker_boost: bool = True


class TTSSettings(BaseModel):
    """Settings and configurations for the ElevenLabs Text-to-Speech (TTS) request."""

    text: str
    voice_model_id: str = "eleven_monolingual_v1"
    voice_settings: VoiceSettings
