package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.PaymentRequest;
import com.dulceshop.backend.dto.PaymentResponse;
import com.dulceshop.backend.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders/{orderId}/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse pay(
            Authentication authentication,
            @PathVariable Long orderId,
            @Valid @RequestBody PaymentRequest request
    ) {
        return paymentService.pay(authentication.getName(), orderId, request);
    }

    @GetMapping
    public List<PaymentResponse> findForOrder(
            Authentication authentication,
            @PathVariable Long orderId
    ) {
        return paymentService.findForOrder(authentication.getName(), orderId);
    }
}
