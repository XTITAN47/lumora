package com.lecturelens.orchestrator.dto.request;

import com.lecturelens.orchestrator.domain.Citation;
import jakarta.validation.constraints.*;
import java.util.List;

public record InternalCompleteRequest(
    @NotBlank String notesMarkdown,
    @NotNull List<Citation> citations
) {}
