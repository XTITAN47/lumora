package com.lecturelens.orchestrator.dto.request;

import com.lecturelens.orchestrator.domain.JobStatus;
import jakarta.validation.constraints.*;

public record InternalProgressRequest(
    @NotNull JobStatus status,
    @Min(0) @Max(100) int progressPct
) {}
