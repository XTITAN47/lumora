from app.clients import whisper_client


def run_transcription(audio_path: str) -> list:
    """
    Transcribes audio using whisper_client.
    Returns a list of dicts (transcript segments).
    """
    return whisper_client.transcribe_audio(audio_path)
