package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.SellerDashboardResponse;
import com.dulceshop.backend.service.SellerDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/seller/dashboard")
@RequiredArgsConstructor
public class SellerDashboardController {

    private final SellerDashboardService sellerDashboardService;

    @GetMapping
    public SellerDashboardResponse get(Authentication authentication) {
        return sellerDashboardService.get(authentication.getName());
    }
}
