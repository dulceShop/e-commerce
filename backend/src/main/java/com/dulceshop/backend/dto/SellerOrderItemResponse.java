package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.OrderItem;

import java.math.BigDecimal;

public record SellerOrderItemResponse(
        Long productId,
        String productName,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal subtotal
) {
    public static SellerOrderItemResponse from(OrderItem item) {
        return new SellerOrderItemResponse(
                item.getProduct().getId(),
                item.getProductName(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
        );
    }
}
