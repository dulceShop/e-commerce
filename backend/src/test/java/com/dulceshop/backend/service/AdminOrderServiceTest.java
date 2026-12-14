package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminOrderResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminOrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private AdminOrderService adminOrderService;

    @Test
    void findAll_returnsEveryOrder_whenNoStatus() {
        when(orderRepository.findAllByOrderByCreatedAtDesc(any()))
                .thenReturn(new PageImpl<>(List.of(accountOrder(OrderStatus.PAID)),
                        PageRequest.of(0, 20), 1));

        PageResponse<AdminOrderResponse> result = adminOrderService.findAll(null, 0, 20);

        assertEquals(1, result.totalElements());
        AdminOrderResponse order = result.content().get(0);
        assertEquals("Sara Alaoui", order.customerName());
        assertEquals("sara@example.com", order.customerEmail());
        assertEquals(1, order.itemsCount());
        verify(orderRepository, never()).findByStatusOrderByCreatedAtDesc(any(), any());
    }

    @Test
    void findAll_filtersByStatus_whenGiven() {
        when(orderRepository.findByStatusOrderByCreatedAtDesc(eq(OrderStatus.SHIPPED), any()))
                .thenReturn(new PageImpl<>(List.of(accountOrder(OrderStatus.SHIPPED)),
                        PageRequest.of(0, 20), 1));

        PageResponse<AdminOrderResponse> result = adminOrderService.findAll(OrderStatus.SHIPPED, 0, 20);

        assertEquals("SHIPPED", result.content().get(0).status().name());
        verify(orderRepository, never()).findAllByOrderByCreatedAtDesc(any());
    }

    @Test
    void findAll_showsTheContactOfAGuestOrder() {
        CustomerOrder order = new CustomerOrder();
        order.setContactName("Visiteur Test");
        order.setContactEmail("visiteur@example.com");
        order.setStatus(OrderStatus.PAID);
        when(orderRepository.findAllByOrderByCreatedAtDesc(any()))
                .thenReturn(new PageImpl<>(List.of(order), PageRequest.of(0, 20), 1));

        AdminOrderResponse response = adminOrderService.findAll(null, 0, 20).content().get(0);

        assertTrue(response.guest());
        assertEquals("Visiteur Test", response.customerName());
        assertEquals("visiteur@example.com", response.customerEmail());
    }

    @Test
    void updateStatus_advancesPaidOrderToPreparing() {
        CustomerOrder order = accountOrder(OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        AdminOrderResponse response = adminOrderService.updateStatus(7L, "preparing");

        assertEquals(OrderStatus.PREPARING, response.status());
        assertEquals(OrderStatus.PREPARING, order.getStatus());
    }

    @Test
    void updateStatus_rejectsSkippingSteps() {
        CustomerOrder order = accountOrder(OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class,
                () -> adminOrderService.updateStatus(7L, "DELIVERED"));
        assertEquals(OrderStatus.PAID, order.getStatus());
    }

    @Test
    void updateStatus_rejectsCancellingFromTheAdminSpace() {
        CustomerOrder order = accountOrder(OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class,
                () -> adminOrderService.updateStatus(7L, "CANCELLED"));
        assertEquals(OrderStatus.PAID, order.getStatus());
    }

    @Test
    void updateStatus_rejectsUnpaidOrder() {
        CustomerOrder order = accountOrder(OrderStatus.PENDING_PAYMENT);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class,
                () -> adminOrderService.updateStatus(7L, "PREPARING"));
    }

    @Test
    void updateStatus_rejectsUnknownStatus() {
        CustomerOrder order = accountOrder(OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class,
                () -> adminOrderService.updateStatus(7L, "TELEPORTED"));
    }

    @Test
    void updateStatus_throwsNotFound_whenOrderDoesNotExist() {
        when(orderRepository.findById(7L)).thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> adminOrderService.updateStatus(7L, "PREPARING"));
    }

    private CustomerOrder accountOrder(OrderStatus status) {
        User user = new User();
        user.setFirstName("Sara");
        user.setLastName("Alaoui");
        user.setEmail("sara@example.com");

        OrderItem item = new OrderItem();
        item.setProductName("Robe");
        item.setUnitPrice(new BigDecimal("120.00"));
        item.setQuantity(1);

        CustomerOrder order = new CustomerOrder();
        order.setUser(user);
        order.setStatus(status);
        order.setTotalAmount(new BigDecimal("120.00"));
        order.addItem(item);
        return order;
    }
}
