import os
import subprocess
import logging
from app.clients import s3_client
from app.config import settings

logger = logging.getLogger(__name__)


def download_source(job_id: str, source_type: str, source_ref: str, bucket: str, local_dir: str) -> str:
    """
    Downloads source video.
    source_type: 'YOUTUBE' or 'UPLOAD'
    source_ref: URL for youtube, or s3 key for upload.
    Returns local file path.
    """
    os.makedirs(local_dir, exist_ok=True)
    local_path = os.path.join(local_dir, "source_video.mp4")

    if source_type == "YOUTUBE":
        logger.info("Downloading YouTube video: %s", source_ref)
        command = ["yt-dlp"]
        # Optional proxy (e.g. "http://user:pass@host:port"), read from the
        # YTDLP_PROXY environment variable so credentials never live in code.
        if settings.ytdlp_proxy:
            command += ["--proxy", settings.ytdlp_proxy]
        command += [
            "--impersonate", "chrome",
            "--extractor-args", "youtube:player_client=ios,android,web",
            "-f", "b",
            "-o", local_path,
            source_ref
        ]
        try:
            subprocess.run(command, check=True, timeout=1800, capture_output=True, text=True)
        except subprocess.CalledProcessError as e:
            logger.error("yt-dlp failed with exit code %d\nstdout: %s\nstderr: %s", e.returncode, e.stdout, e.stderr)
            raise RuntimeError(f"yt-dlp failed: {e.stderr}")
    elif source_type == "UPLOAD":
        logger.info("Downloading uploaded file from S3: %s", source_ref)
        s3_client.download_file(bucket, source_ref, local_path)
    else:
        raise ValueError(f"Unknown source_type: {source_type}")

    return local_path
