package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.service.OrderCancellationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class OrderCancelController {

    private final OrderCancellationService orderCancellationService;

    @PostMapping("/api/orders/{id}/cancel")
    public OrderResponse cancel(
            Authentication authentication,
            @PathVariable Long id
    ) {
        return orderCancellationService.cancel(authentication.getName(), id);
    }
}
