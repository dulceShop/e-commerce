package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Payment;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderCancellationServiceTest {

    private static final String EMAIL = "client@example.com";

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private OrderCancellationService cancellationService;

    private User customer;
    private Product product;
    private CustomerOrder order;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setEmail(EMAIL);
        customer.setRole(Role.CUSTOMER);

        product = new Product();
        product.setId(6L);
        product.setName("Robe d'été");
        product.setPrice(new BigDecimal("20.00"));
        product.setStockQuantity(3);

        order = new CustomerOrder();
        order.setId(20L);
        order.setUser(customer);
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setTotalAmount(new BigDecimal("40.00"));

        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setProductName("Robe d'été");
        item.setUnitPrice(new BigDecimal("20.00"));
        item.setQuantity(2);
        order.addItem(item);
    }

    private void customerWithOrder() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(orderRepository.findWithLockByIdAndUserEmail(20L, EMAIL))
                .thenReturn(Optional.of(order));
    }

    private Payment payment(PaymentStatus status) {
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setStatus(status);
        return payment;
    }

    @Test
    void cancel_restoresStock_whenOrderIsPendingPayment() {
        customerWithOrder();
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));

        OrderResponse response = cancellationService.cancel(EMAIL, 20L);

        assertEquals(OrderStatus.CANCELLED, response.status());
        assertEquals(5, product.getStockQuantity());
        verifyNoInteractions(paymentRepository);
    }

    @Test
    void cancel_refundsSuccessfulPayment_whenOrderIsPaid() {
        order.setStatus(OrderStatus.PAID);
        customerWithOrder();
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));
        Payment failed = payment(PaymentStatus.FAILED);
        Payment successful = payment(PaymentStatus.SUCCESSFUL);
        when(paymentRepository.findByOrderIdOrderByCreatedAtDesc(20L))
                .thenReturn(List.of(successful, failed));

        cancellationService.cancel(EMAIL, 20L);

        assertEquals(PaymentStatus.REFUNDED, successful.getStatus());
        assertEquals(PaymentStatus.FAILED, failed.getStatus());
        assertEquals(OrderStatus.CANCELLED, order.getStatus());
        assertEquals(5, product.getStockQuantity());
    }

    @Test
    void cancel_throwsException_whenOrderIsAlreadyShipped() {
        order.setStatus(OrderStatus.SHIPPED);
        customerWithOrder();

        assertThrows(BadRequestException.class,
                () -> cancellationService.cancel(EMAIL, 20L));

        assertEquals(3, product.getStockQuantity());
        verifyNoInteractions(productRepository, paymentRepository);
    }

    @Test
    void cancel_throwsException_whenOrderIsAlreadyCancelled() {
        order.setStatus(OrderStatus.CANCELLED);
        customerWithOrder();

        assertThrows(BadRequestException.class,
                () -> cancellationService.cancel(EMAIL, 20L));

        assertEquals(3, product.getStockQuantity());
    }

    @Test
    void cancel_throwsException_whenOrderBelongsToAnotherCustomer() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(orderRepository.findWithLockByIdAndUserEmail(99L, EMAIL))
                .thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> cancellationService.cancel(EMAIL, 99L));
    }

    @Test
    void cancel_throwsException_whenUserIsNotCustomer() {
        customer.setRole(Role.SELLER);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));

        assertThrows(BadRequestException.class,
                () -> cancellationService.cancel(EMAIL, 20L));

        verifyNoInteractions(orderRepository, productRepository, paymentRepository);
    }
}
