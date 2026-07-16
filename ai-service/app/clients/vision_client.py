import openai
import logging
from app.config import settings

logger = logging.getLogger(__name__)

client = openai.OpenAI(api_key=settings.openai_api_key)

VISION_SYSTEM_PROMPT = (
    "You are an expert OCR assistant specialized in analyzing lecture slides, "
    "whiteboards, and educational materials. For each frame:\n"
    "1. Extract ALL visible text verbatim (titles, bullet points, equations, code)\n"
    "2. Describe any diagrams, charts, graphs, or visual elements\n"
    "3. Note any mathematical equations or formulas (use LaTeX notation)\n"
    "4. Identify the type of content (slide, whiteboard, document, screen share)\n\n"
    "Return a structured description focusing on the informational content, "
    "not the visual aesthetics. Be thorough — every piece of text matters for note-taking."
)


def analyze_frames(base64_frames: list[str]) -> list[dict]:
    """
    Analyzes lecture frames using a vision-capable LLM for OCR and content extraction.
    Each frame is processed individually to extract text, equations, diagrams, etc.
    Returns a list of dicts with 'description' containing the extracted content.
    """
    results = []
    for i, frame in enumerate(base64_frames):
        try:
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": VISION_SYSTEM_PROMPT},
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": (
                                    "Extract all text, equations, diagrams, and structured content "
                                    "from this lecture frame. Include any visible slide titles, "
                                    "bullet points, code snippets, mathematical notation, and "
                                    "diagram descriptions."
                                ),
                            },
                            {
                                "type": "image_url",
                                "image_url": {"url": f"data:image/jpeg;base64,{frame}"},
                            },
                        ],
                    },
                ],
                max_tokens=1000,
            )
            description = response.choices[0].message.content
            results.append({"description": description})
            logger.info("Vision: processed frame %d/%d", i + 1, len(base64_frames))
        except Exception as e:
            logger.warning("Vision failed on frame %d: %s", i, e)
            results.append({"description": "", "error": str(e)})
    return results
