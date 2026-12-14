package com.dulceshop.backend.exception;

public class CouponAlreadyExistsException extends RuntimeException {

    public CouponAlreadyExistsException(String code) {
        super("Un code promotionnel \"" + code + "\" existe déjà");
    }
}
