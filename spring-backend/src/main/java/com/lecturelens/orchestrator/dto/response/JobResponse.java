package com.lecturelens.orchestrator.dto.response;

public record JobResponse(
    String id,
    String sourceType,
    String sourceRef,
    String mode,
    String status,
    int progressPct,
    String errorMessage,
    String createdAt,
    String updatedAt,
    String name,
    String description,
    String subject
) {}
