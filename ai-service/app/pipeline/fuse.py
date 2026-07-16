import json
import logging

logger = logging.getLogger(__name__)


def fuse_data(transcript: list, vision_data: list) -> dict:
    """
    Merges transcript segments and vision OCR data by timestamp to produce
    a time-aligned fused representation.

    The transcript is a list of segments with 'start'/'end' times (seconds).
    The vision_data is a list of per-frame dicts with a 'description' (OCR text).
    Frame filenames use {timestampMs}.jpg naming, so we align by mapping frame
    index to the nearest transcript segment.

    Returns a dict with 'fused': list of time-aligned entries.
    """
    if not transcript:
        return {"fused": []}

    # If transcript is a dict (Whisper verbose_json), extract segments
    segments = transcript
    if isinstance(transcript, dict):
        segments = transcript.get("segments", [])

    fused_entries = []

    for seg in segments:
        start = seg.get("start", 0)
        end = seg.get("end", start)
        text = seg.get("text", "")

        # Find vision frames that fall within this segment's time range
        matched_vision = []
        if vision_data:
            for i, frame_data in enumerate(vision_data):
                # Frame timestamps are at 1fps, so index * 1 = seconds
                frame_time_sec = i  # 1fps extraction
                if start <= frame_time_sec <= end:
                    matched_vision.append(frame_data)

        entry = {
            "start": start,
            "end": end,
            "transcript_text": text.strip(),
            "slide_content": [
                v.get("description", "") for v in matched_vision if v.get("description")
            ],
        }
        fused_entries.append(entry)

    logger.info(
        "Fused %d transcript segments with %d vision frames → %d entries",
        len(segments), len(vision_data) if vision_data else 0, len(fused_entries)
    )

    return {"fused": fused_entries}
