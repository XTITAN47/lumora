package com.lecturelens.orchestrator.domain;

public enum JobStatus {
    QUEUED,
    DOWNLOADING,
    EXTRACTING,
    TRANSCRIBING,
    VISION,
    FUSING,
    SEGMENTING,
    GENERATING,
    ENRICHING,
    DONE,
    FAILED
}
