from app.clients import llm_client


def generate_notes(segments: dict, mode: str) -> dict:
    """
    Generates notes and citations from segments.
    """
    res = llm_client.generate_notes(segments, mode)
    return {
        "notesMarkdown": res.get("notesMarkdown", res.get("notes", "")),
        "citations": res.get("citations", [])
    }
