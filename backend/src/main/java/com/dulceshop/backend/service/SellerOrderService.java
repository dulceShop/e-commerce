package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.SellerOrderResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SellerOrderService {

    // Le vendeur fait avancer la commande d'une étape à la fois.
    private static final Map<OrderStatus, OrderStatus> NEXT_STATUS = Map.of(
            OrderStatus.PAID, OrderStatus.PREPARING,
            OrderStatus.PREPARING, OrderStatus.SHIPPED,
            OrderStatus.SHIPPED, OrderStatus.DELIVERED
    );

    private final OrderRepository orderRepository;

    @Transactional(readOnly = true)
    public List<SellerOrderResponse> findMine(String sellerEmail) {
        return orderRepository.findSellerOrders(sellerEmail).stream()
                .map(order -> SellerOrderResponse.from(order, sellerEmail))
                .toList();
    }

    /**
     * Fait avancer la commande (PAID -> PREPARING -> SHIPPED -> DELIVERED).
     * Un vendeur ne peut modifier que les commandes contenant ses propres articles.
     */
    @Transactional
    public SellerOrderResponse updateStatus(String sellerEmail, Long orderId, String statusValue) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        boolean ownsItem = order.getItems().stream()
                .anyMatch(item -> item.getProduct() != null
                        && item.getProduct().getSeller() != null
                        && sellerEmail.equalsIgnoreCase(
                                item.getProduct().getSeller().getEmail()));

        if (!ownsItem) {
            // On ne révèle pas l'existence d'une commande d'un autre vendeur.
            throw new OrderNotFoundException(orderId);
        }

        OrderStatus target = parseStatus(statusValue);
        OrderStatus next = NEXT_STATUS.get(order.getStatus());

        if (next != target) {
            throw new BadRequestException(
                    "Impossible de passer la commande de " + order.getStatus()
                            + " à " + target);
        }

        order.setStatus(target);

        return SellerOrderResponse.from(order, sellerEmail);
    }

    private OrderStatus parseStatus(String statusValue) {
        try {
            return OrderStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException | NullPointerException exception) {
            throw new BadRequestException("Statut de commande inconnu : " + statusValue);
        }
    }
}
