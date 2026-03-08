from pydantic import BaseModel
from enum import Enum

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