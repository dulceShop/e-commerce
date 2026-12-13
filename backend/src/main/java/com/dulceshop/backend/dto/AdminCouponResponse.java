package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.Coupon;

import java.time.LocalDateTime;

public record AdminCouponResponse(
        Long id,
        String code,
        int discountPercent,
        boolean active,
        LocalDateTime expiresAt,
        LocalDateTime createdAt
) {
    public static AdminCouponResponse from(Coupon coupon) {
        return new AdminCouponResponse(
                coupon.getId(),
                coupon.getCode(),
                coupon.getDiscountPercent(),
                coupon.isActive(),
                coupon.getExpiresAt(),
                coupon.getCreatedAt()
        );
    }
}
