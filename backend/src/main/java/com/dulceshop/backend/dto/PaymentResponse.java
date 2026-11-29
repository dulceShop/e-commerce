package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Payment;
import com.dulceshop.backend.entity.PaymentMethod;
import com.dulceshop.backend.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long id,
        String transactionReference,
        BigDecimal amount,
        String currency,
        PaymentMethod method,
        PaymentStatus status,
        OrderStatus orderStatus,
        LocalDateTime createdAt
) {

    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getTransactionReference(),
                payment.getAmount(),
                payment.getCurrency(),
                payment.getMethod(),
                payment.getStatus(),
                payment.getOrder().getStatus(),
                payment.getCreatedAt()
        );
    }
}
