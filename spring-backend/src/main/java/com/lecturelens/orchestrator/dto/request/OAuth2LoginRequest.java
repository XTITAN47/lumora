package com.lecturelens.orchestrator.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record OAuth2LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String provider,
        @NotBlank String providerId,
        String name
) {
}
