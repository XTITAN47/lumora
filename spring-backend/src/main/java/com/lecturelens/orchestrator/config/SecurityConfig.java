package com.lecturelens.orchestrator.config;

import com.lecturelens.orchestrator.security.InternalSecretFilter;
import com.lecturelens.orchestrator.security.JwtAuthFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Configures Spring Security for a stateless, JWT-authenticated REST API.
 *
 * <p>Filter ordering:
 * <ol>
 *   <li>{@link InternalSecretFilter} — gates {@code /internal/**} with a shared secret</li>
 *   <li>{@link JwtAuthFilter} — validates Bearer tokens for all other protected routes</li>
 *   <li>{@link UsernamePasswordAuthenticationFilter} — standard Spring Security filter (unused but serves as anchor)</li>
 * </ol>
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final InternalSecretFilter internalSecretFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, InternalSecretFilter internalSecretFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.internalSecretFilter = internalSecretFilter;
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/internal/**").permitAll()
                        .requestMatchers("/actuator/health").permitAll()
                        .anyRequest().authenticated())
                .addFilterBefore(internalSecretFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter()
                                    .write("{\"error\": \"UNAUTHORIZED\", \"message\": \"Authentication required\"}");
                        }));

        return http.build();
    }
}
