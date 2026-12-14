package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.User;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AdminOrderResponse(
        Long id,
        String customerName,
        String customerEmail,
        boolean guest,
        OrderStatus status,
        BigDecimal totalAmount,
        BigDecimal discountAmount,
        String couponCode,
        int itemsCount,
        LocalDateTime createdAt
) {
    public static AdminOrderResponse from(CustomerOrder order) {
        User user = order.getUser();

        String name = user == null
                ? order.getContactName()
                : (user.getFirstName() + " " + user.getLastName()).trim();
        String email = user == null ? order.getContactEmail() : user.getEmail();

        return new AdminOrderResponse(
                order.getId(),
                name,
                email,
                user == null,
                order.getStatus(),
                order.getTotalAmount(),
                order.getDiscountAmount(),
                order.getCouponCode(),
                order.getItems().size(),
                order.getCreatedAt()
        );
    }
}
