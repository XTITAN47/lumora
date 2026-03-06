package com.lecturelens.orchestrator.dto.request;

import com.lecturelens.orchestrator.domain.NoteMode;
import com.lecturelens.orchestrator.domain.SourceType;
import jakarta.validation.constraints.*;

public record CreateJobRequest(
    @NotNull SourceType sourceType,
    @NotBlank String sourceRef,
    @NotNull NoteMode mode,
    String name,
    String description,
    String subject
) {}
