import time
import json
import logging
from pydantic import ValidationError
from app.clients import sqs_client, spring_client
from app.worker.runner import process_job
from app.models.schemas import SqsMessage
from app.config import settings

logger = logging.getLogger(__name__)
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s"
)


def start_polling():
    queue_url = settings.sqs_queue_url
    logger.info("Starting SQS polling on %s", queue_url)

    while True:
        messages = sqs_client.receive_messages(queue_url, max_messages=1, wait_time_seconds=20)
        for msg in messages:
            job_id = None
            receipt_handle = msg["ReceiptHandle"]
            try:
                body = json.loads(msg["Body"])
                job_id = body.get("jobId")
                sqs_msg = SqsMessage(**body)
                logger.info("Processing job %s", sqs_msg.jobId)

                # Extend visibility timeout for long-running jobs (30 min)
                sqs_client.change_message_visibility(
                    queue_url, receipt_handle, visibility_timeout=1800
                )

                process_job(sqs_msg)
                # Success: Delete message
                sqs_client.delete_message(queue_url, receipt_handle)

            except (ValidationError, ValueError, KeyError, json.JSONDecodeError) as ve:
                # Malformed message — report failure if we have a jobId, then delete
                # so it's not retried forever (permanent failure).
                logger.error("Malformed SQS message: %s", ve)
                if job_id:
                    try:
                        spring_client.report_fail(job_id, f"Malformed SQS message: {ve}")
                    except Exception:
                        logger.exception("Failed to report malformed message failure")
                sqs_client.delete_message(queue_url, receipt_handle)

            except Exception as e:
                # Transient failure — don't delete so SQS redelivers after
                # visibility timeout expires.
                logger.exception("Transient error processing message: %s", e)

        time.sleep(1)


if __name__ == "__main__":
    start_polling()
