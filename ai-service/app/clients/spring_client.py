import logging
import httpx
from tenacity import retry, wait_exponential, stop_after_attempt, retry_if_exception_type
from app.config import settings
from app.models.schemas import ProgressPayload, CompletePayload, FailPayload, ArtifactPayload

logger = logging.getLogger(__name__)

TIMEOUT = httpx.Timeout(30.0)


def _get_headers():
    return {
        "X-Internal-Secret": settings.internal_secret,
        "Content-Type": "application/json"
    }


@retry(
    wait=wait_exponential(multiplier=1, min=2, max=10),
    stop=stop_after_attempt(3),
    retry=retry_if_exception_type(httpx.RequestError)
)
def report_progress(job_id: str, status: str, progress_pct: int) -> None:
    """Report pipeline progress to Spring Boot orchestrator."""
    url = f"{settings.spring_base_url}/internal/jobs/{job_id}/progress"
    payload = ProgressPayload(status=status, progressPct=progress_pct)
    logger.info("Progress job_id=%s status=%s pct=%d", job_id, status, progress_pct)
    response = httpx.post(url, json=payload.model_dump(), headers=_get_headers(), timeout=TIMEOUT)
    response.raise_for_status()


@retry(
    wait=wait_exponential(multiplier=1, min=2, max=10),
    stop=stop_after_attempt(3),
    retry=retry_if_exception_type(httpx.RequestError)
)
def report_complete(job_id: str, notes_markdown: str, citations: list) -> None:
    """Report job completion with generated notes and citations."""
    url = f"{settings.spring_base_url}/internal/jobs/{job_id}/complete"
    payload = CompletePayload(notesMarkdown=notes_markdown, citations=citations)
    logger.info("Completion job_id=%s", job_id)
    response = httpx.post(url, json=payload.model_dump(), headers=_get_headers(), timeout=TIMEOUT)
    response.raise_for_status()


@retry(
    wait=wait_exponential(multiplier=1, min=2, max=10),
    stop=stop_after_attempt(3),
    retry=retry_if_exception_type(httpx.RequestError)
)
def report_fail(job_id: str, error_message: str) -> None:
    """Report job failure to Spring Boot orchestrator."""
    url = f"{settings.spring_base_url}/internal/jobs/{job_id}/fail"
    payload = FailPayload(errorMessage=error_message)
    logger.error("Failure job_id=%s error=%s", job_id, error_message)
    response = httpx.post(url, json=payload.model_dump(), headers=_get_headers(), timeout=TIMEOUT)
    response.raise_for_status()


@retry(
    wait=wait_exponential(multiplier=1, min=2, max=10),
    stop=stop_after_attempt(3),
    retry=retry_if_exception_type(httpx.RequestError)
)
def report_artifact(job_id: str, kind: str, s3_key: str) -> None:
    """Register an artifact with Spring Boot orchestrator."""
    url = f"{settings.spring_base_url}/internal/jobs/{job_id}/artifacts"
    payload = ArtifactPayload(kind=kind, s3Key=s3_key)
    logger.info("Artifact job_id=%s kind=%s", job_id, kind)
    response = httpx.post(url, json=payload.model_dump(), headers=_get_headers(), timeout=TIMEOUT)
    response.raise_for_status()
