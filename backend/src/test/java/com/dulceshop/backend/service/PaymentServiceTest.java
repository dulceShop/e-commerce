package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PaymentRequest;
import com.dulceshop.backend.dto.PaymentResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Payment;
import com.dulceshop.backend.entity.PaymentMethod;
import com.dulceshop.backend.entity.PaymentStatus;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.PaymentRepository;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    private static final String EMAIL = "client@example.com";

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private PaymentService paymentService;

    private User customer;
    private CustomerOrder order;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setEmail(EMAIL);
        customer.setRole(Role.CUSTOMER);

        order = new CustomerOrder();
        order.setId(20L);
        order.setUser(customer);
        order.setStatus(OrderStatus.PENDING_PAYMENT);
        order.setTotalAmount(new BigDecimal("40.00"));
    }

    private void customerWithOrder() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(orderRepository.findWithLockByIdAndUserEmail(20L, EMAIL))
                .thenReturn(Optional.of(order));
    }

    @Test
    void pay_marksOrderAsPaid_whenPaymentSucceeds() {
        customerWithOrder();
        when(paymentRepository.save(any(Payment.class)))
                .thenAnswer(i -> i.getArgument(0));

        PaymentResponse response = paymentService.pay(
                EMAIL, 20L, new PaymentRequest(PaymentMethod.CARD, false));

        assertEquals(PaymentStatus.SUCCESSFUL, response.status());
        assertEquals(OrderStatus.PAID, response.orderStatus());
        assertEquals(OrderStatus.PAID, order.getStatus());
        assertEquals(new BigDecimal("40.00"), response.amount());
        assertNotNull(response.transactionReference());
    }

    @Test
    void pay_keepsOrderPending_whenPaymentFails() {
        customerWithOrder();
        when(paymentRepository.save(any(Payment.class)))
                .thenAnswer(i -> i.getArgument(0));

        PaymentResponse response = paymentService.pay(
                EMAIL, 20L, new PaymentRequest(PaymentMethod.CARD, true));

        assertEquals(PaymentStatus.FAILED, response.status());
        assertEquals(OrderStatus.PENDING_PAYMENT, order.getStatus());
    }

    @Test
    void pay_throwsException_whenOrderIsAlreadyPaid() {
        order.setStatus(OrderStatus.PAID);
        customerWithOrder();

        assertThrows(BadRequestException.class,
                () -> paymentService.pay(
                        EMAIL, 20L, new PaymentRequest(PaymentMethod.CARD, false)));

        verify(paymentRepository, never()).save(any());
    }

    @Test
    void pay_throwsException_whenOrderBelongsToAnotherCustomer() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(orderRepository.findWithLockByIdAndUserEmail(99L, EMAIL))
                .thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> paymentService.pay(
                        EMAIL, 99L, new PaymentRequest(PaymentMethod.CARD, false)));

        verify(paymentRepository, never()).save(any());
    }

    @Test
    void pay_throwsException_whenUserIsNotCustomer() {
        customer.setRole(Role.SELLER);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));

        assertThrows(BadRequestException.class,
                () -> paymentService.pay(
                        EMAIL, 20L, new PaymentRequest(PaymentMethod.CARD, false)));

        verifyNoInteractions(orderRepository, paymentRepository);
    }
}
