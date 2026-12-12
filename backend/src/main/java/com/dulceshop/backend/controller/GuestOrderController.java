package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.GuestOrderRequest;
import com.dulceshop.backend.dto.GuestOrderResponse;
import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.dto.PaymentRequest;
import com.dulceshop.backend.dto.PaymentResponse;
import com.dulceshop.backend.service.GuestOrderService;
import com.dulceshop.backend.service.OrderCancellationService;
import com.dulceshop.backend.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Commandes des visiteurs (sans compte). Le jeton secret renvoyé à la
 * création doit être fourni dans l'en-tête X-Guest-Token.
 */
@RestController
@RequestMapping("/api/guest/orders")
@RequiredArgsConstructor
public class GuestOrderController {

    private final GuestOrderService guestOrderService;
    private final PaymentService paymentService;
    private final OrderCancellationService orderCancellationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GuestOrderResponse create(@Valid @RequestBody GuestOrderRequest request) {
        return guestOrderService.create(request);
    }

    @GetMapping("/{id}")
    public GuestOrderResponse find(
            @PathVariable Long id,
            @RequestHeader("X-Guest-Token") String guestToken
    ) {
        return guestOrderService.find(id, guestToken);
    }

    @PostMapping("/{id}/payments")
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse pay(
            @PathVariable Long id,
            @RequestHeader("X-Guest-Token") String guestToken,
            @Valid @RequestBody PaymentRequest request
    ) {
        return paymentService.payGuest(id, guestToken, request);
    }

    @GetMapping("/{id}/payments")
    public List<PaymentResponse> payments(
            @PathVariable Long id,
            @RequestHeader("X-Guest-Token") String guestToken
    ) {
        return paymentService.findForGuestOrder(id, guestToken);
    }

    @PostMapping("/{id}/cancel")
    public OrderResponse cancel(
            @PathVariable Long id,
            @RequestHeader("X-Guest-Token") String guestToken
    ) {
        return orderCancellationService.cancelGuest(id, guestToken);
    }
}
