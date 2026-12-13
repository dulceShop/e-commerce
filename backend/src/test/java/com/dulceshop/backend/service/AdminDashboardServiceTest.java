package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminDashboardResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.repository.OrderItemRepository;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminDashboardServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private OrderItemRepository orderItemRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AdminDashboardService adminDashboardService;

    @Test
    void get_returnsRealMetricsInMad() {
        when(orderRepository.sumRevenueByStatusIn(anyCollection()))
                .thenReturn(new BigDecimal("1500.00"));
        when(orderRepository.count()).thenReturn(12L);
        when(userRepository.countByRole(Role.CUSTOMER)).thenReturn(8L);
        when(userRepository.countByRole(Role.SELLER)).thenReturn(3L);
        when(orderItemRepository.findBestProducts(anyCollection(), any(PageRequest.class)))
                .thenReturn(List.<Object[]>of(
                        new Object[]{"Sac Alma", 4L, new BigDecimal("1200.00")}
                ));
        when(orderRepository.findAllByOrderByCreatedAtDesc(any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(order()), PageRequest.of(0, 5), 1));

        AdminDashboardResponse response = adminDashboardService.get();

        assertEquals(new BigDecimal("1500.00"), response.revenue());
        assertEquals(12, response.ordersCount());
        assertEquals(8, response.customersCount());
        assertEquals(3, response.sellersCount());
        assertEquals("Sac Alma", response.bestProducts().get(0).name());
        assertEquals(4, response.bestProducts().get(0).sold());
        assertEquals(new BigDecimal("1200.00"), response.bestProducts().get(0).revenue());
        assertEquals(1, response.recentOrders().size());
    }

    @Test
    void get_returnsZeroRevenue_whenNoPaidOrderExists() {
        when(orderRepository.sumRevenueByStatusIn(anyCollection()))
                .thenReturn(null);
        when(orderRepository.count()).thenReturn(0L);
        when(userRepository.countByRole(Role.CUSTOMER)).thenReturn(0L);
        when(userRepository.countByRole(Role.SELLER)).thenReturn(0L);
        when(orderItemRepository.findBestProducts(anyCollection(), any(PageRequest.class)))
                .thenReturn(List.of());
        when(orderRepository.findAllByOrderByCreatedAtDesc(any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 5), 0));

        AdminDashboardResponse response = adminDashboardService.get();

        assertEquals(BigDecimal.ZERO, response.revenue());
        assertTrue(response.bestProducts().isEmpty());
        assertTrue(response.recentOrders().isEmpty());
    }

    private CustomerOrder order() {
        User customer = new User();
        customer.setId(4L);
        customer.setFirstName("Sara");
        customer.setLastName("Alaoui");
        customer.setEmail("sara@example.com");

        CustomerOrder order = new CustomerOrder();
        order.setId(7L);
        order.setUser(customer);
        order.setStatus(OrderStatus.PAID);
        order.setTotalAmount(new BigDecimal("120.00"));
        order.setShippingAddress("Casablanca");
        order.setCreatedAt(LocalDateTime.of(2026, 12, 1, 10, 0));

        return order;
    }
}
