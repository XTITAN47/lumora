package com.lecturelens.orchestrator.controller;

import com.lecturelens.orchestrator.dto.request.OAuth2LoginRequest;
import com.lecturelens.orchestrator.dto.response.AuthResponse;
import com.lecturelens.orchestrator.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/internal/auth")
public class InternalAuthController {

    private final AuthService authService;

    public InternalAuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/oauth2")
    public ResponseEntity<AuthResponse> oauth2Login(@Valid @RequestBody OAuth2LoginRequest request) {
        AuthResponse response = authService.oauth2Login(request);
        return ResponseEntity.ok(response);
    }
}
