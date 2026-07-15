package com.lecturelens.orchestrator.controller;

import com.lecturelens.orchestrator.dto.request.InternalArtifactRequest;
import com.lecturelens.orchestrator.dto.request.InternalCompleteRequest;
import com.lecturelens.orchestrator.dto.request.InternalFailRequest;
import com.lecturelens.orchestrator.dto.request.InternalProgressRequest;
import com.lecturelens.orchestrator.service.InternalCallbackService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/internal/jobs/{id}")
public class InternalController {

    private final InternalCallbackService callbackService;

    public InternalController(InternalCallbackService callbackService) {
        this.callbackService = callbackService;
    }

    @PostMapping("/progress")
    public ResponseEntity<Map<String, Boolean>> updateProgress(
            @PathVariable UUID id,
            @Valid @RequestBody InternalProgressRequest request) {
        callbackService.updateProgress(id, request);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PostMapping("/complete")
    public ResponseEntity<Map<String, Boolean>> completeJob(
            @PathVariable UUID id,
            @Valid @RequestBody InternalCompleteRequest request) {
        callbackService.completeJob(id, request);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PostMapping("/fail")
    public ResponseEntity<Map<String, Boolean>> failJob(
            @PathVariable UUID id,
            @Valid @RequestBody InternalFailRequest request) {
        callbackService.failJob(id, request);
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PostMapping("/artifacts")
    public ResponseEntity<Map<String, Object>> registerArtifact(
            @PathVariable UUID id,
            @Valid @RequestBody InternalArtifactRequest request) {
        UUID artifactId = callbackService.registerArtifact(id, request);
        return ResponseEntity.ok(Map.of("ok", true, "artifactId", artifactId.toString()));
    }
}
