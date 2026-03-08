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
