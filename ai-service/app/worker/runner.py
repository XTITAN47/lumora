import os
import json
import shutil
import base64
import logging
from app.pipeline.download import download_source
from app.pipeline.extract import extract_audio, extract_frames
from app.pipeline.transcribe import run_transcription
from app.pipeline.vision import run_vision
from app.pipeline.fuse import fuse_data
from app.pipeline.segment import segment_content
from app.pipeline.generate import generate_notes
from app.pipeline.enrich import enrich_notes
from app.cleanup.cleanup import cleanup_job
from app.clients import s3_client, spring_client
from app.config import settings
from app.models.schemas import SqsMessage, NoteMode, SourceType

logger = logging.getLogger(__name__)


def process_job(msg: SqsMessage):
    job_id = msg.jobId
    user_id = msg.userId
    source_type = msg.sourceType
    source_ref = msg.sourceRef
    mode = msg.mode
    bucket = msg.s3Bucket

    local_dir = os.path.join(settings.temp_dir, job_id)
    os.makedirs(local_dir, exist_ok=True)

    try:
        # ── 1. Download ──────────────────────────────────────────────
        spring_client.report_progress(job_id, "DOWNLOADING", 5)
        video_path = download_source(job_id, source_type.value, source_ref, bucket, local_dir)

        # ── 2. Extract Audio ─────────────────────────────────────────
        spring_client.report_progress(job_id, "EXTRACTING", 15)
        audio_path = os.path.join(local_dir, "audio.mp3")
        audio_s3_key = f"audio/{job_id}/audio.mp3"
        if not s3_client.object_exists(bucket, audio_s3_key):
            extract_audio(video_path, audio_path)
            s3_client.upload_file(audio_path, bucket, audio_s3_key)
        else:
            logger.info("Checkpoint: audio artifact exists, skipping extraction")
            s3_client.download_file(bucket, audio_s3_key, audio_path)
        spring_client.report_artifact(job_id, "AUDIO", audio_s3_key)

        # ── 3. Extract Frames ────────────────────────────────────────
        spring_client.report_progress(job_id, "EXTRACTING", 18)
        frames_dir = os.path.join(local_dir, "frames")
        has_video_frames = False
        # Check if frames already exist in S3
        if s3_client.prefix_has_objects(bucket, f"frames/{job_id}/"):
            logger.info("Checkpoint: frames artifact exists, skipping frame extraction")
            # Download existing frames locally for later stages
            frame_keys = s3_client.list_keys(bucket, f"frames/{job_id}/")
            os.makedirs(frames_dir, exist_ok=True)
            frame_paths = []
            for key in frame_keys:
                local_fp = os.path.join(frames_dir, os.path.basename(key))
                s3_client.download_file(bucket, key, local_fp)
                frame_paths.append(local_fp)
            has_video_frames = len(frame_paths) > 0
        else:
            frame_paths = extract_frames(video_path, frames_dir)
            has_video_frames = len(frame_paths) > 0
            for fp in frame_paths:
                ts_ms = os.path.splitext(os.path.basename(fp))[0]
                frame_s3_key = f"frames/{job_id}/{ts_ms}.jpg"
                s3_client.upload_file(fp, bucket, frame_s3_key)
        if has_video_frames:
            spring_client.report_artifact(job_id, "FRAMES", f"frames/{job_id}/")

        # ── 4. Transcribe ────────────────────────────────────────────
        spring_client.report_progress(job_id, "TRANSCRIBING", 30)
        transcript_s3_key = f"transcripts/{job_id}/transcript.json"
        if s3_client.object_exists(bucket, transcript_s3_key):
            logger.info("Checkpoint: transcript artifact exists, skipping transcription")
            raw = s3_client.get_object_as_string(bucket, transcript_s3_key)
            transcript = json.loads(raw)
        else:
            transcript = run_transcription(audio_path)
            transcript_path = os.path.join(local_dir, "transcript.json")
            with open(transcript_path, "w") as f:
                json.dump(transcript, f)
            s3_client.upload_file(transcript_path, bucket, transcript_s3_key)
        spring_client.report_artifact(job_id, "TRANSCRIPT", transcript_s3_key)

        # ── 5. Vision (skip if audio-only / no frames) ───────────────
        vision_data = []
        vision_s3_key = f"vision/{job_id}/vision_ocr.json"
        if has_video_frames:
            spring_client.report_progress(job_id, "VISION", 50)
            if s3_client.object_exists(bucket, vision_s3_key):
                logger.info("Checkpoint: vision artifact exists, skipping vision")
                raw = s3_client.get_object_as_string(bucket, vision_s3_key)
                vision_data = json.loads(raw)
            else:
                base64_frames = []
                for fp in frame_paths:
                    with open(fp, "rb") as img_f:
                        base64_frames.append(base64.b64encode(img_f.read()).decode("utf-8"))
                vision_data = run_vision(base64_frames)
                vision_path = os.path.join(local_dir, "vision_ocr.json")
                with open(vision_path, "w") as f:
                    json.dump(vision_data, f)
                s3_client.upload_file(vision_path, bucket, vision_s3_key)
            spring_client.report_artifact(job_id, "VISION_OCR", vision_s3_key)

        # ── 6. Fuse ─────────────────────────────────────────────────
        spring_client.report_progress(job_id, "FUSING", 63)
        fused_s3_key = f"fused/{job_id}/fused.json"
        if s3_client.object_exists(bucket, fused_s3_key):
            logger.info("Checkpoint: fused artifact exists, skipping fuse")
            raw = s3_client.get_object_as_string(bucket, fused_s3_key)
            fused_data = json.loads(raw)
        else:
            fused_data = fuse_data(transcript, vision_data)
            fused_path = os.path.join(local_dir, "fused.json")
            with open(fused_path, "w") as f:
                json.dump(fused_data, f)
            s3_client.upload_file(fused_path, bucket, fused_s3_key)
        spring_client.report_artifact(job_id, "FUSED", fused_s3_key)

        # ── 7. Segment ──────────────────────────────────────────────
        spring_client.report_progress(job_id, "SEGMENTING", 68)
        segments_s3_key = f"segments/{job_id}/segments.json"
        if s3_client.object_exists(bucket, segments_s3_key):
            logger.info("Checkpoint: segments artifact exists, skipping segmentation")
            raw = s3_client.get_object_as_string(bucket, segments_s3_key)
            segments = json.loads(raw)
        else:
            segments = segment_content(fused_data)
            segments_path = os.path.join(local_dir, "segments.json")
            with open(segments_path, "w") as f:
                json.dump(segments, f)
            s3_client.upload_file(segments_path, bucket, segments_s3_key)
        spring_client.report_artifact(job_id, "SEGMENTS", segments_s3_key)

        # ── 8. Generate ─────────────────────────────────────────────
        spring_client.report_progress(job_id, "GENERATING", 80)
        notes = generate_notes(segments, mode.value)

        # ── 9. Enrich ───────────────────────────────────────────────
        if mode != NoteMode.CLASS_ONLY:
            spring_client.report_progress(job_id, "ENRICHING", 95)
            final_notes = enrich_notes(notes, mode.value)
        else:
            spring_client.report_progress(job_id, "ENRICHING", 99)
            final_notes = notes

        # Upload final notes markdown to S3
        notes_md = final_notes.get("notesMarkdown", "")
        notes_s3_key = f"notes/{job_id}/notes.md"
        s3_client.put_object_as_string(bucket, notes_s3_key, notes_md)

        # Build citation list for completion callback
        citations = final_notes.get("citations", [])

        # Report completion
        spring_client.report_complete(job_id, notes_md, citations)
        logger.info("Job %s completed successfully", job_id)

        # Cleanup S3 temp files (uploads/ and frames/)
        cleanup_job(job_id, user_id, bucket)

    except Exception as e:
        logger.exception("Job %s failed: %s", job_id, str(e))
        try:
            spring_client.report_fail(job_id, str(e))
        except Exception:
            logger.exception("Failed to report failure for job %s", job_id)
        # Cleanup S3 temp files even on failure (per contract)
        try:
            cleanup_job(job_id, user_id, bucket)
        except Exception:
            logger.exception("Failed to cleanup job %s after failure", job_id)
    finally:
        # Always clean up local temp directory
        if os.path.exists(local_dir):
            shutil.rmtree(local_dir, ignore_errors=True)
