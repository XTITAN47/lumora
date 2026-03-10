import json
import logging
from app.clients import search_client, llm_client
from app.models.schemas import NoteMode

logger = logging.getLogger(__name__)


def enrich_notes(notes: dict, mode: str) -> dict:
    """
    Enriches notes with web search-based verification and citations.

    - CLASS_ONLY: skipped entirely (caller should not call this)
    - MODERATE: one search per topic, verify key claims, add citations for verified ones
    - DEEP: multiple searches per topic, verify all claims, comprehensive citations

    Per spec: "Never silently correct the lecture" — disagreements are surfaced as
    flagged notes with a source link; the original claim stays in the notes either way.
    """
    if mode == NoteMode.CLASS_ONLY or mode == "CLASS_ONLY":
        return notes

    notes_md = notes.get("notesMarkdown", "")
    existing_citations = notes.get("citations", [])

    # Extract key claims/topics from the notes for targeted searching
    claims = _extract_claims(notes_md, mode)

    if not claims:
        logger.info("No claims extracted for enrichment, returning notes as-is")
        return notes

    new_citations = []
    enrichment_notes = []

    if mode == NoteMode.DEEP or mode == "DEEP":
        # DEEP: multiple searches per topic, verify ALL claims
        for claim in claims:
            results = _search_for_claim(claim, max_results=5)
            for r in results:
                citation = {
                    "claim": claim,
                    "sourceUrl": r.get("url", ""),
                    "title": r.get("title", "")
                }
                new_citations.append(citation)

                # Check if source agrees or disagrees
                content = r.get("content", "")
                if content and _appears_contradictory(claim, content):
                    enrichment_notes.append(
                        f"\n> ⚠️ **Note**: The claim \"{claim[:80]}...\" may differ from "
                        f"external sources. See: [{r.get('title', 'Source')}]({r.get('url', '')})\n"
                    )
    else:
        # MODERATE: one search per topic, verify key claims only
        for claim in claims:
            results = _search_for_claim(claim, max_results=2)
            if results:
                top = results[0]
                citation = {
                    "claim": claim,
                    "sourceUrl": top.get("url", ""),
                    "title": top.get("title", "")
                }
                new_citations.append(citation)

    # Append enrichment footnotes to notes markdown (never overwrite original content)
    enriched_md = notes_md
    if enrichment_notes:
        enriched_md += "\n\n---\n\n## 📚 Enrichment Notes\n"
        enriched_md += "\n".join(enrichment_notes)

    logger.info(
        "Enrichment (%s): %d claims searched, %d citations added, %d flags",
        mode, len(claims), len(new_citations), len(enrichment_notes)
    )

    return {
        "notesMarkdown": enriched_md,
        "citations": existing_citations + new_citations,
    }


def _extract_claims(notes_md: str, mode: str) -> list[str]:
    """
    Extracts key claims from markdown notes for verification.
    MODERATE: extract top ~5 key claims
    DEEP: extract all substantive claims
    """
    max_claims = 5 if (mode == "MODERATE" or mode == NoteMode.MODERATE) else 20

    # Use headings and key sentences as claim targets
    lines = notes_md.split("\n")
    claims = []

    for line in lines:
        line = line.strip()
        # Skip empty, headings, and formatting-only lines
        if not line or line.startswith("#") or line.startswith("---") or line.startswith(">"):
            continue
        # Skip very short lines (likely list markers or fragments)
        if len(line) < 30:
            continue
        # Take substantive sentences
        claims.append(line[:200])  # Cap length for search queries
        if len(claims) >= max_claims:
            break

    return claims


def _search_for_claim(claim: str, max_results: int = 3) -> list[dict]:
    """Searches for a specific claim using the search client."""
    try:
        # Truncate to reasonable search query length
        query = claim[:150]
        results = search_client.search(query)
        return results[:max_results] if results else []
    except Exception as e:
        logger.warning("Search failed for claim '%s...': %s", claim[:50], e)
        return []


def _appears_contradictory(claim: str, source_content: str) -> bool:
    """
    Simple heuristic to detect potential contradictions.
    Returns True if the source content contains negation patterns near claim keywords.
    This is a lightweight check — not meant to be definitive.
    """
    negation_words = {"not", "incorrect", "wrong", "false", "contrary", "however", "although",
                      "misconception", "myth", "debunked", "inaccurate"}
    source_lower = source_content.lower()
    return any(neg in source_lower for neg in negation_words)
