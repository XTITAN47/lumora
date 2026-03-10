from pydantic import BaseModel
from enum import Enum
from typing import List


class SourceType(str, Enum):
    UPLOAD = "UPLOAD"
    YOUTUBE = "YOUTUBE"


class NoteMode(str, Enum):
    CLASS_ONLY = "CLASS_ONLY"
    MODERATE = "MODERATE"
    DEEP = "DEEP"


class Citation(BaseModel):
    claim: str
    sourceUrl: str
    title: str

class JobStatus(str, Enum):
    QUEUED = "QUEUED"
    DOWNLOADING = "DOWNLOADING"
    EXTRACTING = "EXTRACTING"
    TRANSCRIBING = "TRANSCRIBING"
    VISION = "VISION"
    FUSING = "FUSING"
    SEGMENTING = "SEGMENTING"
    GENERATING = "GENERATING"
    ENRICHING = "ENRICHING"
    DONE = "DONE"
    FAILED = "FAILED"


class ProgressPayload(BaseModel):
    status: JobStatus
    progressPct: int


class FailPayload(BaseModel):
    errorMessage: str


class ArtifactKind(str, Enum):
    AUDIO = "AUDIO"
    FRAMES = "FRAMES"
    TRANSCRIPT = "TRANSCRIPT"
    VISION_OCR = "VISION_OCR"
    FUSED = "FUSED"
    SEGMENTS = "SEGMENTS"


class ArtifactPayload(BaseModel):
    kind: ArtifactKind
    s3Key: str


class CompletePayload(BaseModel):
    notesMarkdown: str
    citations: List[Citation]


class SqsMessage(BaseModel):
    jobId: str
    userId: str
    sourceType: SourceType
    sourceRef: str
    mode: NoteMode
    s3Bucket: str