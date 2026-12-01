package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.Address;

public record AddressResponse(
        Long id,
        String street,
        String city,
        String postalCode,
        String country,
        boolean primary
) {

    public static AddressResponse from(Address address) {
        return new AddressResponse(
                address.getId(),
                address.getStreet(),
                address.getCity(),
                address.getPostalCode(),
                address.getCountry(),
                address.isPrimary()
        );
    }
}
