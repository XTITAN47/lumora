package com.lecturelens.orchestrator.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Servlet filter that protects {@code /internal/**} endpoints with a shared-secret
 * header. Requests that do not carry a valid {@code X-Internal-Secret} header are
 * immediately rejected with a {@code 401 Unauthorized} JSON response.
 *
 * <p>This filter is ordered <em>before</em> {@link JwtAuthFilter} so that internal
 * requests are authenticated by the shared secret alone, without requiring a JWT.
 */
@Component
public class InternalSecretFilter extends OncePerRequestFilter {

    @Value("${app.internal-secret}")
    private String internalSecret;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String headerValue = request.getHeader("X-Internal-Secret");

        if (headerValue == null || !java.security.MessageDigest.isEqual(
                headerValue.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                internalSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8))) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter()
                    .write("{\"error\": \"UNAUTHORIZED\", \"message\": \"Invalid or missing internal secret\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    /**
     * This filter applies <em>only</em> to {@code /internal/**} paths.
     * All other paths are skipped.
     */
    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        return !request.getServletPath().startsWith("/internal/");
    }
}
