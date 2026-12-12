package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.CouponRequest;
import com.dulceshop.backend.dto.CouponResponse;
import com.dulceshop.backend.service.CouponService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Coupons", description = "Codes promotionnels")
@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @Operation(summary = "Vérifier un code promotionnel")
    @PostMapping("/validate")
    public CouponResponse validate(@Valid @RequestBody CouponRequest request) {
        return couponService.validate(request.code());
    }
}
