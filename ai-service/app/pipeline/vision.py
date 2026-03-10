from app.clients import vision_client


def run_vision(base64_frames: list) -> dict:
    """
    Analyzes frames for OCR and visual info.
    Expects base64-encoded frame strings.
    Returns vision data.
    """
    return vision_client.analyze_frames(base64_frames)
