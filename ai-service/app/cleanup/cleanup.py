import logging
from app.clients import s3_client

logger = logging.getLogger(__name__)


def cleanup_job(job_id: str, user_id: str, bucket: str):
    """
    Deletes uploads/{userId}/{jobId}/ and frames/{jobId}/ from S3.
    Called after DONE or FAILED as required by contracts.md §6.
    
    The uploads key convention is: uploads/{userId}/{jobId}/original.{ext}
    The frames key convention is: frames/{jobId}/{timestampMs}.jpg
    """
    logger.info("Cleaning up S3 files for job %s", job_id)
    s3_client.delete_prefix(bucket, f"uploads/{user_id}/{job_id}/")
    s3_client.delete_prefix(bucket, f"frames/{job_id}/")
