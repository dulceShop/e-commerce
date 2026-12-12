package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateOrderRequest(
        @NotBlank(message = "shippingAddress is required")
        @Size(max = 500, message = "shippingAddress must not exceed 500 characters")
        String shippingAddress,
        @Size(max = 50, message = "couponCode must not exceed 50 characters")
        String couponCode
) {
}
