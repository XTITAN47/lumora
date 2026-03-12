import threading
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.worker.consumer import start_polling

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Start the SQS consumer thread on app startup."""
    consumer_thread = threading.Thread(target=start_polling, daemon=True, name="sqs-consumer")
    consumer_thread.start()
    logger.info("SQS consumer thread started")
    yield
    logger.info("Shutting down")


app = FastAPI(title="LectureLens AI Service", lifespan=lifespan)


@app.get("/health")
def health_check():
    return {"status": "ok"}
