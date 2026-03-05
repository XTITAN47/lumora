package com.lecturelens.orchestrator.security;

import java.util.UUID;

/**
 * Lightweight principal object stored in the {@link org.springframework.security.core.context.SecurityContext}
 * after successful JWT authentication. This is intentionally <em>not</em> a
 * {@link org.springframework.security.core.userdetails.UserDetails} implementation —
 * it carries only the minimum identity claims extracted from the token.
 */
public class UserPrincipal {

    private final UUID userId;
    private final String email;

    public UserPrincipal(UUID userId, String email) {
        this.userId = userId;
        this.email = email;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }

    @Override
    public String toString() {
        return "UserPrincipal{userId=" + userId + ", email='" + email + "'}";
    }
}
