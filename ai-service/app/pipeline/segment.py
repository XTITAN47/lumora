import json
import logging
from app.clients import llm_client

logger = logging.getLogger(__name__)


def segment_content(fused_data: dict) -> dict:
    """
    Segments the fused transcript+vision data into logical topic sections
    using LLM-based topic detection.

    Takes the fused entries (transcript text + slide content per time range)
    and asks the LLM to identify topic boundaries and group content accordingly.

    Returns a dict with 'segments': list of topic segments, each containing
    a 'topic', 'start', 'end', and 'content' (combined transcript + slide text).
    """
    fused_entries = fused_data.get("fused", [])

    if not fused_entries:
        return {"segments": []}

    # Build a concise text representation for the LLM
    text_for_segmentation = []
    for i, entry in enumerate(fused_entries):
        parts = [f"[{entry.get('start', 0):.0f}s-{entry.get('end', 0):.0f}s]"]
        if entry.get("transcript_text"):
            parts.append(entry["transcript_text"])
        if entry.get("slide_content"):
            parts.append(f"(Slide: {'; '.join(entry['slide_content'])})")
        text_for_segmentation.append(" ".join(parts))

    combined_text = "\n".join(text_for_segmentation)

    # Use the LLM to identify topic segments
    try:
        result = llm_client.segment_transcript(combined_text)

        # Parse LLM response — expects JSON with 'segments' key
        if isinstance(result, dict):
            raw_segments = result.get("segments", "")
            if isinstance(raw_segments, str):
                try:
                    parsed = json.loads(raw_segments)
                    if isinstance(parsed, dict):
                        raw_segments = parsed.get("segments", [parsed])
                    elif isinstance(parsed, list):
                        raw_segments = parsed
                except (json.JSONDecodeError, TypeError):
                    # LLM returned non-JSON; fall back to simple segmentation
                    raw_segments = None

            if isinstance(raw_segments, list) and len(raw_segments) > 0:
                logger.info("LLM segmented content into %d topics", len(raw_segments))
                return {"segments": raw_segments}

        logger.warning("LLM segmentation returned unexpected format, falling back")
    except Exception as e:
        logger.warning("LLM segmentation failed (%s), falling back to simple segmentation", e)

    # Fallback: group fused entries into roughly equal segments by time
    return _simple_segment(fused_entries)


def _simple_segment(fused_entries: list) -> dict:
    """
    Fallback segmentation: groups fused entries into segments of ~5 minutes each.
    """
    if not fused_entries:
        return {"segments": []}

    SEGMENT_DURATION = 300  # 5 minutes in seconds
    segments = []
    current_segment = {
        "topic": "Section 1",
        "start": fused_entries[0].get("start", 0),
        "entries": []
    }
    segment_count = 1

    for entry in fused_entries:
        entry_start = entry.get("start", 0)
        segment_start = current_segment["start"]

        if entry_start - segment_start >= SEGMENT_DURATION and current_segment["entries"]:
            # Close current segment
            current_segment["end"] = current_segment["entries"][-1].get("end", entry_start)
            current_segment["content"] = _merge_entries(current_segment["entries"])
            del current_segment["entries"]
            segments.append(current_segment)

            # Start new segment
            segment_count += 1
            current_segment = {
                "topic": f"Section {segment_count}",
                "start": entry_start,
                "entries": []
            }

        current_segment["entries"].append(entry)

    # Close final segment
    if current_segment["entries"]:
        current_segment["end"] = current_segment["entries"][-1].get("end", 0)
        current_segment["content"] = _merge_entries(current_segment["entries"])
        del current_segment["entries"]
        segments.append(current_segment)

    logger.info("Simple segmentation: %d segments from %d entries", len(segments), len(fused_entries))
    return {"segments": segments}


def _merge_entries(entries: list) -> str:
    """Merge fused entries into a single text block."""
    parts = []
    for entry in entries:
        if entry.get("transcript_text"):
            parts.append(entry["transcript_text"])
        if entry.get("slide_content"):
            parts.append("[Slide: " + "; ".join(entry["slide_content"]) + "]")
    return "\n".join(parts)
