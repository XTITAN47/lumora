import os
import subprocess
import logging
import imagehash
from PIL import Image

def extract_audio(video_path: str, out_audio_path: str):
    """
    Extracts audio using ffmpeg.
    """
    command = [
        "ffmpeg",
        "-i", video_path,
        "-q:a", "0",
        "-map", "a",
        "-y",
        out_audio_path
    ]
    subprocess.run(command, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=600)

def extract_frames(video_path: str, out_dir: str, threshold: int = 10) -> list:
    """
    Extracts frames using ffmpeg at 1 fps.
    Uses perceptual hash diffing to keep only changed frames.
    Frames are named by their timestamp in milliseconds per contracts.md §6:
        frames/{jobId}/{timestampMs}.jpg
    Returns list of local file paths of kept frames.
    Returns empty list if the input has no video stream (audio-only files).
    """
    # Check if file has a video stream before attempting extraction
    try:
        probe = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v",
             "-show_entries", "stream=codec_type", "-of", "csv=p=0", video_path],
            capture_output=True, text=True, timeout=30
        )
        if "video" not in probe.stdout:
            logging.getLogger(__name__).info("No video stream found in %s — skipping frame extraction", video_path)
            return []
    except (subprocess.SubprocessError, FileNotFoundError):
        logging.getLogger(__name__).warning("ffprobe check failed, attempting frame extraction anyway")

    os.makedirs(out_dir, exist_ok=True)
    temp_dir = os.path.join(out_dir, "temp")
    os.makedirs(temp_dir, exist_ok=True)

    # Extract frames at 1 fps, named sequentially
    command = [
        "ffmpeg",
        "-i", video_path,
        "-vf", "fps=1",
        "-y",
        os.path.join(temp_dir, "frame_%05d.jpg")
    ]
    subprocess.run(command, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=600)

    frames = sorted([f for f in os.listdir(temp_dir) if f.endswith(".jpg")])
    kept_frames = []
    prev_hash = None

    for i, frame in enumerate(frames):
        frame_path = os.path.join(temp_dir, frame)
        img = Image.open(frame_path)
        curr_hash = imagehash.phash(img)

        if prev_hash is None or abs(curr_hash - prev_hash) > threshold:
            # Name file by timestamp in milliseconds (1 fps → frame index * 1000)
            timestamp_ms = i * 1000
            final_name = f"{timestamp_ms}.jpg"
            final_path = os.path.join(out_dir, final_name)
            os.rename(frame_path, final_path)
            kept_frames.append(final_path)
            prev_hash = curr_hash
        else:
            os.remove(frame_path)

    # Clean up temp directory
    if os.path.exists(temp_dir):
        try:
            os.rmdir(temp_dir)
        except OSError:
            pass
    return kept_frames
