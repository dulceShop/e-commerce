package com.dulceshop.backend.exception;

public class CouponNotFoundException extends RuntimeException {

    public CouponNotFoundException(Long id) {
        super("Code promotionnel introuvable : " + id);
    }
}
