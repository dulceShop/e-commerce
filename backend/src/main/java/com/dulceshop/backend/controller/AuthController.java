package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.AuthResponse;
import com.dulceshop.backend.dto.ForgotPasswordRequest;
import com.dulceshop.backend.dto.LoginRequest;
import com.dulceshop.backend.dto.MessageResponse;
import com.dulceshop.backend.dto.RegisterRequest;
import com.dulceshop.backend.dto.ResetPasswordRequest;
import com.dulceshop.backend.dto.UserResponse;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.service.AuthService;
import com.dulceshop.backend.service.PasswordResetService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(
        name = "Authentication",
        description = "Customer registration and JWT authentication"
)
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @Operation(summary = "Register a new customer")
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        User user = authService.register(request);
        return UserResponse.from(user);
    }

    @Operation(summary = "Authenticate and return a JWT token")
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @Operation(summary = "Request a password reset link")
    @PostMapping("/forgot-password")
    public MessageResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.requestReset(request.email());
        return new MessageResponse(
                "Si un compte correspond à cette adresse, un e-mail de réinitialisation a été envoyé.");
    }

    @Operation(summary = "Reset password with a valid token")
    @PostMapping("/reset-password")
    public MessageResponse resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request.token(), request.newPassword());
        return new MessageResponse("Votre mot de passe a été réinitialisé. Vous pouvez vous connecter.");
    }
}