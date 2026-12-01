package com.dulceshop.backend.exception;

public class AddressNotFoundException extends RuntimeException {
    public AddressNotFoundException(Long id) {
        super("Address not found: " + id);
    }
}
