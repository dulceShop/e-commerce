package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.PasswordResetToken;
import com.dulceshop.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    void deleteByUserAndUsedAtIsNullAndExpiresAtBefore(User user, LocalDateTime now);

    void deleteByUser(User user);
}
