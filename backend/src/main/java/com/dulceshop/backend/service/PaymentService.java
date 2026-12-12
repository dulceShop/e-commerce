package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PaymentRequest;
import com.dulceshop.backend.dto.PaymentResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Payment;
import com.dulceshop.backend.entity.PaymentStatus;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.PaymentRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    static final String CURRENCY = "MAD";

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    /**
     * Paiement simulé d'une commande. Réussi : la commande passe à PAID.
     * Refusé : la commande reste PENDING_PAYMENT et le client peut réessayer.
     */
    @Transactional
    public PaymentResponse pay(String email, Long orderId, PaymentRequest request) {
        findCustomer(email);

        CustomerOrder order = orderRepository.findWithLockByIdAndUserEmail(orderId, email)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        return completePayment(order, request);
    }

    /**
     * Paiement simulé d'une commande passée sans compte, identifiée par
     * le jeton secret renvoyé à la création de la commande.
     */
    @Transactional
    public PaymentResponse payGuest(Long orderId, String guestToken, PaymentRequest request) {
        CustomerOrder order = findGuestOrderForUpdate(orderId, guestToken);

        return completePayment(order, request);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> findForOrder(String email, Long orderId) {
        findCustomer(email);

        orderRepository.findByIdAndUserEmail(orderId, email)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        return paymentRepository.findByOrderIdOrderByCreatedAtDesc(orderId).stream()
                .map(PaymentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> findForGuestOrder(Long orderId, String guestToken) {
        CustomerOrder order = orderRepository.findByIdAndGuestToken(orderId, guestToken)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        return paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()).stream()
                .map(PaymentResponse::from)
                .toList();
    }

    private PaymentResponse completePayment(CustomerOrder order, PaymentRequest request) {
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw new BadRequestException("Order is not awaiting payment");
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setTransactionReference(
                "PAY-" + UUID.randomUUID().toString().replace("-", "").toUpperCase());
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency(CURRENCY);
        payment.setMethod(request.method());

        if (Boolean.TRUE.equals(request.simulateFailure())) {
            payment.setStatus(PaymentStatus.FAILED);
        } else {
            payment.setStatus(PaymentStatus.SUCCESSFUL);
            order.setStatus(OrderStatus.PAID);
        }

        return PaymentResponse.from(paymentRepository.save(payment));
    }

    private CustomerOrder findGuestOrderForUpdate(Long orderId, String guestToken) {
        if (guestToken == null || guestToken.isBlank()) {
            throw new OrderNotFoundException(orderId);
        }

        return orderRepository.findWithLockByIdAndGuestToken(orderId, guestToken)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
    }

    private User findCustomer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email));

        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Only customers can pay orders");
        }

        return user;
    }
}
