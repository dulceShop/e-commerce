package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.CreateOrderRequest;
import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.dto.OrderSummaryResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(
            Authentication authentication,
            @Valid @RequestBody CreateOrderRequest request
    ) {
        return orderService.create(authentication.getName(), request);
    }

    @GetMapping
    public PageResponse<OrderSummaryResponse> findMine(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return orderService.findMine(authentication.getName(), page, size);
    }

    @GetMapping("/{id}")
    public OrderResponse findOne(
            Authentication authentication,
            @PathVariable Long id
    ) {
        return orderService.findMine(authentication.getName(), id);
    }
}
