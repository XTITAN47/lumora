import json
import logging
import openai
from app.config import settings

logger = logging.getLogger(__name__)

client = openai.OpenAI(api_key=settings.openai_api_key)

SEGMENTATION_SYSTEM_PROMPT = (
    "You are an expert at analyzing lecture transcripts and identifying topic boundaries. "
    "Given a timestamped lecture transcript (with optional slide content), segment it into "
    "logical topics.\n\n"
    "Return a JSON object with a 'segments' array. Each segment should have:\n"
    "- 'topic': a descriptive topic title\n"
    "- 'start': start time in seconds\n"
    "- 'end': end time in seconds\n"
    "- 'content': the combined transcript and slide text for this segment\n\n"
    "Aim for 3-10 segments for a typical lecture. Group related content together."
)

NOTE_GENERATION_SYSTEM_PROMPT = (
    "You are an expert lecture note-taker who produces comprehensive, well-structured "
    "markdown notes from lecture content. Your notes should be:\n\n"
    "1. **Well-structured**: Use proper markdown headings (##, ###), bullet points, "
    "numbered lists, and tables where appropriate\n"
    "2. **Comprehensive**: Capture all key concepts, definitions, examples, and explanations\n"
    "3. **Accurate**: Preserve the professor's exact claims and terminology — never "
    "silently correct or reinterpret what was said\n"
    "4. **Math-ready**: Use LaTeX notation ($...$ for inline, $$...$$ for display) for any "
    "mathematical expressions or equations\n"
    "5. **Code-aware**: Use fenced code blocks with language tags for any code snippets\n"
    "6. **Slide-integrated**: Incorporate information from slides/whiteboards alongside "
    "the spoken content\n\n"
    "Output the notes as clean markdown. Do NOT wrap in JSON — return raw markdown directly."
)


def segment_transcript(transcript: str) -> dict:
    """
    Uses LLM to segment a timestamped transcript into logical topic sections.
    Returns a dict that should be parseable into segments.
    """
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": SEGMENTATION_SYSTEM_PROMPT},
            {"role": "user", "content": f"Segment the following lecture transcript into topics:\n\n{transcript}"}
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
    )
    content = response.choices[0].message.content
    try:
        return json.loads(content)
    except (json.JSONDecodeError, TypeError):
        return {"segments": content}


def generate_notes(segments: list, mode: str) -> dict:
    """
    Generates structured lecture notes from topic segments.

    The mode affects the depth/style:
    - CLASS_ONLY: concise class notes focused on what the professor covered
    - MODERATE: detailed notes with some additional context
    - DEEP: comprehensive notes with full explanations and examples
    """
    mode_instructions = {
        "CLASS_ONLY": "Generate concise, focused lecture notes capturing exactly what was covered.",
        "MODERATE": "Generate detailed lecture notes with clear explanations. Include examples and context where helpful.",
        "DEEP": "Generate comprehensive, in-depth notes. Include thorough explanations, all examples, "
                "related concepts, and any mathematical derivations shown.",
    }

    mode_detail = mode_instructions.get(mode, mode_instructions["CLASS_ONLY"])

    # Format segments for the LLM
    if isinstance(segments, dict):
        segments_text = json.dumps(segments, indent=2)
    elif isinstance(segments, list):
        segments_text = json.dumps(segments, indent=2)
    else:
        segments_text = str(segments)

    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": NOTE_GENERATION_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Mode: {mode_detail}\n\n"
                    f"Generate structured markdown lecture notes from these topic segments:\n\n"
                    f"{segments_text}"
                ),
            },
        ],
        temperature=0.4,
        max_tokens=4096,
    )

    notes_markdown = response.choices[0].message.content

    # Clean up — remove any JSON wrapping if the LLM accidentally added it
    if notes_markdown.strip().startswith("{"):
        try:
            parsed = json.loads(notes_markdown)
            notes_markdown = parsed.get("notesMarkdown", parsed.get("notes", notes_markdown))
        except (json.JSONDecodeError, TypeError):
            pass

    return {"notesMarkdown": notes_markdown, "citations": []}
