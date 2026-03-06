package com.lecturelens.orchestrator.exception;

import java.util.UUID;

public class NotesNotReadyException extends RuntimeException {

    public NotesNotReadyException(UUID jobId) {
        super("Notes not ready for job: " + jobId);
    }
}
