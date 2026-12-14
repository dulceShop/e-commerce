package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.AdminCouponRequest;
import com.dulceshop.backend.dto.AdminCouponResponse;
import com.dulceshop.backend.dto.CouponActiveRequest;
import com.dulceshop.backend.service.AdminCouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/coupons")
@RequiredArgsConstructor
public class AdminCouponController {

    private final AdminCouponService adminCouponService;

    @GetMapping
    public List<AdminCouponResponse> findAll() {
        return adminCouponService.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminCouponResponse create(@Valid @RequestBody AdminCouponRequest request) {
        return adminCouponService.create(request);
    }

    @PutMapping("/{id}")
    public AdminCouponResponse update(
            @PathVariable Long id,
            @Valid @RequestBody AdminCouponRequest request
    ) {
        return adminCouponService.update(id, request);
    }

    @PatchMapping("/{id}/active")
    public AdminCouponResponse setActive(
            @PathVariable Long id,
            @Valid @RequestBody CouponActiveRequest request
    ) {
        return adminCouponService.setActive(id, request.active());
    }
}
