package com.dulceshop.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record CartQuantityRequest(
        @Min(value = 1, message = "quantity must be between 1 and 99")
        @Max(value = 99, message = "quantity must be between 1 and 99")
        int quantity
) {
}
