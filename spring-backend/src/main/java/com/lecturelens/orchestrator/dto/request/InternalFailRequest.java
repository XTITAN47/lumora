package com.lecturelens.orchestrator.dto.request;

import jakarta.validation.constraints.*;

public record InternalFailRequest(
    @NotBlank String errorMessage
) {}
