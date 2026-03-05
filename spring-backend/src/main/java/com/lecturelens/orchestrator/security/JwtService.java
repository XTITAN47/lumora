package com.lecturelens.orchestrator.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

/**
 * Service responsible for issuing and validating HS256-signed JWTs.
 *
 * <p>The signing key is derived from the plain-text secret configured via
 * {@code app.jwt.secret}. Token lifetime is controlled by {@code app.jwt.expiration-ms}.
 */
@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    private SecretKey signingKey;

    @PostConstruct
    void init() {
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Generate a signed JWT for the given user.
     *
     * @param userId the user's unique identifier (set as the {@code sub} claim)
     * @param email  the user's email address (set as the {@code email} claim)
     * @return a compact, URL-safe JWT string
     */
    public String generateToken(UUID userId, String email) {
        Instant now = Instant.now();

        return Jwts.builder()
                .subject(userId.toString())
                .claim("email", email)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(expirationMs)))
                .signWith(signingKey)
                .compact();
    }

    /**
     * Validate the supplied JWT and extract identity claims.
     *
     * @param token the compact JWT string (without the "Bearer " prefix)
     * @return a {@link UserPrincipal} populated from the token claims
     * @throws JwtException if the token is malformed, expired, or otherwise invalid
     */
    public UserPrincipal validateToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        UUID userId = UUID.fromString(claims.getSubject());
        String email = claims.get("email", String.class);

        return new UserPrincipal(userId, email);
    }
}
