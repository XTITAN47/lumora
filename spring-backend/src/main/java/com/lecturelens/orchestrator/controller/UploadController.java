package com.lecturelens.orchestrator.controller;

import com.lecturelens.orchestrator.dto.request.PresignRequest;
import com.lecturelens.orchestrator.dto.response.PresignResponse;
import com.lecturelens.orchestrator.security.UserPrincipal;
import com.lecturelens.orchestrator.service.PresignService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private final PresignService presignService;

    public UploadController(PresignService presignService) {
        this.presignService = presignService;
    }

    @PostMapping("/presign")
    public ResponseEntity<PresignResponse> presign(
            @Valid @RequestBody PresignRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PresignResponse response = presignService.generatePresignedUrl(
                request, principal.getUserId());
        return ResponseEntity.ok(response);
    }
}
