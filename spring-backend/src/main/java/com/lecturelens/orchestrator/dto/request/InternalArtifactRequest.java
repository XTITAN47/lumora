package com.lecturelens.orchestrator.dto.request;

import com.lecturelens.orchestrator.domain.ArtifactKind;
import jakarta.validation.constraints.*;

public record InternalArtifactRequest(
    @NotNull ArtifactKind kind,
    @NotBlank String s3Key
) {}
