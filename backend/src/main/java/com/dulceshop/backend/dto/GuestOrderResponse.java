package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Commande visiteur. Le jeton n'est renvoyé qu'à la création : il permet
 * ensuite de consulter, payer ou annuler la commande.
 */
public record GuestOrderResponse(
        Long id,
        String guestToken,
        OrderStatus status,
        BigDecimal totalAmount,
        BigDecimal discountAmount,
        String couponCode,
        String shippingAddress,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {

    public static GuestOrderResponse from(CustomerOrder order, String guestToken) {
        return new GuestOrderResponse(
                order.getId(),
                guestToken,
                order.getStatus(),
                order.getTotalAmount(),
                order.getDiscountAmount(),
                order.getCouponCode(),
                order.getShippingAddress(),
                order.getCreatedAt(),
                order.getItems().stream().map(OrderItemResponse::from).toList()
        );
    }
}
