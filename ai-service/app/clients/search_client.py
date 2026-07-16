import logging
from tavily import TavilyClient
from app.config import settings

logger = logging.getLogger(__name__)

tavily_client = TavilyClient(api_key=settings.tavily_api_key)


def search(query: str, max_results: int = 5) -> list:
    """
    Searches the web using Tavily for claim verification and enrichment.
    Returns a list of result dicts with 'url', 'title', 'content' keys.
    """
    try:
        response = tavily_client.search(query=query, max_results=max_results)
        results = response.get("results", [])
        logger.info("Search for '%s...' returned %d results", query[:50], len(results))
        return results
    except Exception as e:
        logger.warning("Tavily search failed for '%s...': %s", query[:50], e)
        return []
