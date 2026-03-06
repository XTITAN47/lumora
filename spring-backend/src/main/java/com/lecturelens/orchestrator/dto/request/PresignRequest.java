package com.lecturelens.orchestrator.dto.request;

import jakarta.validation.constraints.*;

public record PresignRequest(
    @NotBlank String filename,
    @NotBlank String contentType
) {}
