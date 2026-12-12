package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.SellerOrderResponse;
import com.dulceshop.backend.dto.UpdateOrderStatusRequest;
import com.dulceshop.backend.service.SellerOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seller/orders")
@RequiredArgsConstructor
public class SellerOrderController {

    private final SellerOrderService sellerOrderService;

    @GetMapping
    public List<SellerOrderResponse> findMine(Authentication authentication) {
        return sellerOrderService.findMine(authentication.getName());
    }

    @PatchMapping("/{orderId}/status")
    public SellerOrderResponse updateStatus(
            Authentication authentication,
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return sellerOrderService.updateStatus(
                authentication.getName(), orderId, request.status());
    }
}
