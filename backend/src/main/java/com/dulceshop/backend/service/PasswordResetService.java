package com.dulceshop.backend.service;

import com.dulceshop.backend.entity.PasswordResetToken;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.PasswordResetTokenRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private static final int TOKEN_BYTES = 32;
    private static final int EXPIRATION_MINUTES = 30;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    @Transactional
    public void requestReset(String rawEmail) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        User user = userRepository.findByEmail(email).filter(User::isActive).orElse(null);

        // Réponse identique que le compte existe ou non (ne pas révéler l'existence d'un compte).
        if (user == null) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        tokenRepository.deleteByUserAndUsedAtIsNullAndExpiresAtBefore(user, now);

        String rawToken = generateToken();
        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setTokenHash(hashToken(rawToken));
        token.setCreatedAt(now);
        token.setExpiresAt(now.plusMinutes(EXPIRATION_MINUTES));
        tokenRepository.save(token);

        String resetLink = frontendBaseUrl.replaceAll("/$", "") + "/reinitialiser-mot-de-passe?token=" + rawToken;
        String subject = "Réinitialisation de votre mot de passe DulceShop";
        String body = "Bonjour " + user.getFirstName() + ",\n\n"
                + "Vous avez demandé la réinitialisation de votre mot de passe.\n"
                + "Cliquez sur ce lien (valide 30 minutes, usage unique) :\n"
                + resetLink + "\n\n"
                + "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.\n\n"
                + "L'équipe DulceShop";
        emailService.sendPlainText(user.getEmail(), subject, body);
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new BadRequestException("Le lien de réinitialisation est invalide.");
        }

        LocalDateTime now = LocalDateTime.now();
        PasswordResetToken token = tokenRepository.findByTokenHash(hashToken(rawToken))
                .orElseThrow(() -> new BadRequestException("Le lien de réinitialisation est invalide ou expiré."));

        if (token.isUsed() || token.isExpired(now) || !token.getUser().isActive()) {
            throw new BadRequestException("Le lien de réinitialisation est invalide ou expiré.");
        }

        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        token.setUsedAt(now);
    }

    private String generateToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        new SecureRandom().nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponible", e);
        }
    }
}
