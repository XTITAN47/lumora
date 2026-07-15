package com.lecturelens.orchestrator.service;

import com.lecturelens.orchestrator.domain.User;
import com.lecturelens.orchestrator.dto.request.LoginRequest;
import com.lecturelens.orchestrator.dto.request.OAuth2LoginRequest;
import com.lecturelens.orchestrator.dto.request.RegisterRequest;
import com.lecturelens.orchestrator.dto.response.AuthResponse;
import com.lecturelens.orchestrator.dto.response.UserResponse;
import com.lecturelens.orchestrator.exception.EmailAlreadyExistsException;
import com.lecturelens.orchestrator.exception.InvalidCredentialsException;
import com.lecturelens.orchestrator.repository.UserRepository;
import com.lecturelens.orchestrator.security.JwtService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       BCryptPasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new EmailAlreadyExistsException(request.email());
        }

        User user = new User();
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setCreatedAt(Instant.now());

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser.getId(), savedUser.getEmail());
        UserResponse userResponse = toUserResponse(savedUser);

        return new AuthResponse(token, userResponse);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(InvalidCredentialsException::new);

        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        UserResponse userResponse = toUserResponse(user);

        return new AuthResponse(token, userResponse);
    }

    public AuthResponse oauth2Login(OAuth2LoginRequest request) {
        User user = userRepository.findByEmail(request.email()).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(request.email());
            // No password hash for OAuth users
            newUser.setCreatedAt(Instant.now());
            return userRepository.save(newUser);
        });

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        UserResponse userResponse = toUserResponse(user);

        return new AuthResponse(token, userResponse);
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId().toString(),
                user.getEmail(),
                DateTimeFormatter.ISO_INSTANT.format(user.getCreatedAt())
        );
    }
}
