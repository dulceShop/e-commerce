package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.AddressRequest;
import com.dulceshop.backend.dto.AddressResponse;
import com.dulceshop.backend.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/me/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public List<AddressResponse> findMine(Authentication authentication) {
        return addressService.findMine(authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse add(
            Authentication authentication,
            @Valid @RequestBody AddressRequest request
    ) {
        return addressService.add(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    public AddressResponse update(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request
    ) {
        return addressService.update(authentication.getName(), id, request);
    }

    @PutMapping("/{id}/primary")
    public AddressResponse setPrimary(
            Authentication authentication,
            @PathVariable Long id
    ) {
        return addressService.setPrimary(authentication.getName(), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication authentication, @PathVariable Long id) {
        addressService.delete(authentication.getName(), id);
    }
}
