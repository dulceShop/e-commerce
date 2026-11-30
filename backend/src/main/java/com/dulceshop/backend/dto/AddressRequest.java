package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank(message = "street is required")
        @Size(max = 200, message = "street must not exceed 200 characters")
        String street,

        @NotBlank(message = "city is required")
        @Size(max = 100, message = "city must not exceed 100 characters")
        String city,

        @NotBlank(message = "postalCode is required")
        @Size(max = 20, message = "postalCode must not exceed 20 characters")
        String postalCode,

        @NotBlank(message = "country is required")
        @Size(max = 100, message = "country must not exceed 100 characters")
        String country
) {
}
