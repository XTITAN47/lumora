package com.lecturelens.orchestrator.dto.request;

import jakarta.validation.constraints.*;

public record LoginRequest(
    @NotBlank String email,
    @NotBlank String password
) {}
