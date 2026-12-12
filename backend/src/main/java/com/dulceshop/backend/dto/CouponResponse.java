package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.Coupon;

public record CouponResponse(
        String code,
        int discountPercent
) {

    public static CouponResponse from(Coupon coupon) {
        return new CouponResponse(coupon.getCode(), coupon.getDiscountPercent());
    }
}
