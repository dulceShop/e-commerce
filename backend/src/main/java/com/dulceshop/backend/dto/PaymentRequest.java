package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;

/**
 * Paiement simulé : aucune donnée de carte n'est demandée ni enregistrée.
 * simulateFailure permet de tester le cas d'un paiement refusé.
 */
public record PaymentRequest(
        @NotNull(message = "method is required")
        PaymentMethod method,

        Boolean simulateFailure
) {
}
