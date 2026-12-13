package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ProductActiveRequest(

        @NotNull(message = "Le statut du produit est obligatoire")
        Boolean active
) {
}
