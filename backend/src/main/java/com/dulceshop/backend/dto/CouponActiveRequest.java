package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotNull;

public record CouponActiveRequest(

        @NotNull(message = "Le statut du code est obligatoire")
        Boolean active
) {
}
