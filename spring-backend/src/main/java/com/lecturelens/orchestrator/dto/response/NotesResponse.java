package com.lecturelens.orchestrator.dto.response;

import java.util.List;

public record NotesResponse(
    String jobId,
    String contentMarkdown,
    List<CitationResponse> citations,
    String createdAt
) {}
