package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminOrderResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AdminOrderService {

    private static final int MAX_PAGE_SIZE = 100;

    private final OrderRepository orderRepository;

    @Transactional(readOnly = true)
    public PageResponse<AdminOrderResponse> findAll(OrderStatus status, int page, int size) {
        PageRequest pageRequest = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE)
        );

        var orders = status == null
                ? orderRepository.findAllByOrderByCreatedAtDesc(pageRequest)
                : orderRepository.findByStatusOrderByCreatedAtDesc(status, pageRequest);

        return PageResponse.from(orders.map(AdminOrderResponse::from));
    }

    /**
     * Fait avancer une commande payée d'une étape à la fois
     * (PAID -> PREPARING -> SHIPPED -> DELIVERED), comme pour le vendeur.
     * L'annulation reste réservée au client, car elle rembourse et remet le stock.
     */
    @Transactional
    public AdminOrderResponse updateStatus(Long orderId, String statusValue) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        OrderStatus target = parseStatus(statusValue);

        if (order.getStatus().next() != target) {
            throw new BadRequestException(
                    "Impossible de passer la commande de " + order.getStatus()
                            + " à " + target);
        }

        order.setStatus(target);

        return AdminOrderResponse.from(order);
    }

    private OrderStatus parseStatus(String statusValue) {
        try {
            return OrderStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException exception) {
            throw new BadRequestException("Statut de commande inconnu : " + statusValue);
        }
    }
}
