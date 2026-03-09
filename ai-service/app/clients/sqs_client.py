import logging
import boto3
from app.config import settings

logger = logging.getLogger(__name__)

sqs = boto3.client(
    "sqs", 
    region_name=settings.aws_region,
    endpoint_url=settings.get_aws_endpoint_url,
    aws_access_key_id=settings.aws_access_key_id,
    aws_secret_access_key=settings.aws_secret_access_key
)


def receive_messages(queue_url: str, max_messages: int = 1, wait_time_seconds: int = 20) -> list:
    """Poll SQS for messages."""
    response = sqs.receive_message(
        QueueUrl=queue_url,
        MaxNumberOfMessages=max_messages,
        WaitTimeSeconds=wait_time_seconds,
    )
    return response.get("Messages", [])


def delete_message(queue_url: str, receipt_handle: str) -> None:
    """Delete a processed message from SQS."""
    sqs.delete_message(QueueUrl=queue_url, ReceiptHandle=receipt_handle)
    logger.info("Deleted SQS message handle=%s...", receipt_handle[:20])


def change_message_visibility(queue_url: str, receipt_handle: str, visibility_timeout: int) -> None:
    """Extend the visibility timeout for a message (used for long-running jobs)."""
    sqs.change_message_visibility(
        QueueUrl=queue_url,
        ReceiptHandle=receipt_handle,
        VisibilityTimeout=visibility_timeout,
    )
    logger.info("Extended visibility timeout to %ds for handle=%s...", visibility_timeout, receipt_handle[:20])
