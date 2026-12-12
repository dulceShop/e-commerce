package com.dulceshop.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Commande passée par un visiteur sans compte.
 * Le panier est envoyé par le front (panier local) au moment du paiement.
 */
public record GuestOrderRequest(
        @NotBlank(message = "shippingAddress is required")
        @Size(max = 500, message = "shippingAddress must not exceed 500 characters")
        String shippingAddress,

        @NotBlank(message = "contactName is required")
        @Size(max = 200, message = "contactName must not exceed 200 characters")
        String contactName,

        @NotBlank(message = "contactEmail is required")
        @Email(message = "contactEmail must be a valid email")
        @Size(max = 150, message = "contactEmail must not exceed 150 characters")
        String contactEmail,

        @Size(max = 50, message = "couponCode must not exceed 50 characters")
        String couponCode,

        @NotEmpty(message = "items are required")
        @Valid
        List<GuestOrderItemRequest> items
) {
}
