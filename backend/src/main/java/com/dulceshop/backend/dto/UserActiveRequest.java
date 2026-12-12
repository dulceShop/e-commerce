package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotNull;

public record UserActiveRequest(
        @NotNull(message = "active is required")
        Boolean active
) {
}
