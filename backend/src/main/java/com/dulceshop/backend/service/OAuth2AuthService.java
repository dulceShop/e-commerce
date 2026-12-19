package com.dulceshop.backend.service;

import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OAuth2AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public String loginOrCreate(String email, String firstName, String lastName) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("L'adresse e-mail du compte OAuth est requise.");
        }

        String normalized = email.trim().toLowerCase();
        User user = userRepository.findByEmail(normalized)
                .orElseGet(() -> createUser(normalized, firstName, lastName));

        if (!user.isActive()) {
            throw new BadRequestException("Ce compte est desactive.");
        }

        return jwtService.generateToken(user.getEmail());
    }

    private User createUser(String email, String firstName, String lastName) {
        User user = new User();
        user.setFirstName(normalizeName(firstName, "Utilisateur"));
        user.setLastName(normalizeName(lastName, "DulceShop"));
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setRole(Role.CUSTOMER);
        return userRepository.save(user);
    }

    private String normalizeName(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        String trimmed = value.trim();
        return trimmed.length() > 100 ? trimmed.substring(0, 100) : trimmed;
    }
}
