package com.dulceshop.backend.entity;

public enum OrderStatus {
    PENDING_PAYMENT, PAID, PREPARING, SHIPPED, DELIVERED, CANCELLED;

    // Étape suivante du traitement d'une commande payée (null si aucune).
    public OrderStatus next() {
        return switch (this) {
            case PAID -> PREPARING;
            case PREPARING -> SHIPPED;
            case SHIPPED -> DELIVERED;
            default -> null;
        };
    }
}
