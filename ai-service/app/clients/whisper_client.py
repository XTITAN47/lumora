import openai
from app.config import settings

client = openai.OpenAI(api_key=settings.openai_api_key)

def transcribe_audio(file_path: str) -> dict:
    with open(file_path, "rb") as audio_file:
        transcript = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            response_format="verbose_json"
        )
    
    if hasattr(transcript, "model_dump"):
        return transcript.model_dump()
    elif hasattr(transcript, "dict"):
        return transcript.dict()
    return transcript
