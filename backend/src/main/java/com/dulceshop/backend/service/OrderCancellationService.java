package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.PaymentStatus;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.PaymentRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderCancellationService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    /**
     * Annule une commande tant qu'elle n'est pas en préparation :
     * le stock est remis, et un paiement réussi passe à REFUNDED.
     * Tout se fait dans une seule transaction.
     */
    @Transactional
    public OrderResponse cancel(String email, Long orderId) {
        findCustomer(email);

        CustomerOrder order = orderRepository.findWithLockByIdAndUserEmail(orderId, email)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        return cancelOrder(order);
    }

    @Transactional
    public OrderResponse cancelGuest(Long orderId, String guestToken) {
        if (guestToken == null || guestToken.isBlank()) {
            throw new OrderNotFoundException(orderId);
        }

        CustomerOrder order = orderRepository.findWithLockByIdAndGuestToken(orderId, guestToken)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        return cancelOrder(order);
    }

    private OrderResponse cancelOrder(CustomerOrder order) {
        OrderStatus status = order.getStatus();
        if (status != OrderStatus.PENDING_PAYMENT && status != OrderStatus.PAID) {
            throw new BadRequestException("Order can no longer be cancelled");
        }

        // Remise en stock (produits verrouillés, comme à la création de la commande).
        List<Long> productIds = order.getItems().stream()
                .map(item -> item.getProduct().getId())
                .toList();
        Map<Long, Product> products = productRepository.findAllByIdForUpdate(productIds)
                .stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        for (OrderItem item : order.getItems()) {
            Product product = products.get(item.getProduct().getId());
            if (product != null) {
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
            }
        }

        // Une commande déjà payée est remboursée (paiement simulé).
        if (status == OrderStatus.PAID) {
            paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()).stream()
                    .filter(payment -> payment.getStatus() == PaymentStatus.SUCCESSFUL)
                    .forEach(payment -> payment.setStatus(PaymentStatus.REFUNDED));
        }

        order.setStatus(OrderStatus.CANCELLED);

        String to = order.getUser() != null ? order.getUser().getEmail() : order.getContactEmail();
        String name = order.getUser() != null ? order.getUser().getFirstName() : order.getContactName();
        emailService.sendOrderCancellation(to, name, order.getId());

        return OrderResponse.from(order);
    }

    private User findCustomer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email));

        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Only customers can cancel orders");
        }

        return user;
    }
}
