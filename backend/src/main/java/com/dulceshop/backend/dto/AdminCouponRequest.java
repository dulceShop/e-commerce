package com.dulceshop.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AdminCouponRequest(

        @NotBlank(message = "Le code est obligatoire")
        @Size(max = 50, message = "Le code ne doit pas dépasser 50 caractères")
        String code,

        @NotNull(message = "Le pourcentage est obligatoire")
        @Min(value = 1, message = "Le pourcentage doit être compris entre 1 et 100")
        @Max(value = 100, message = "Le pourcentage doit être compris entre 1 et 100")
        Integer discountPercent,

        // Null = sans date d'expiration.
        LocalDateTime expiresAt,

        // Null = valeur par défaut (actif à la création).
        Boolean active
) {
}
