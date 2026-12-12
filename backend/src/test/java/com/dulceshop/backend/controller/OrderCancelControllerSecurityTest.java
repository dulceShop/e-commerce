package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.JwtService;
import com.dulceshop.backend.service.OrderCancellationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(OrderCancelController.class)
@Import(SecurityConfig.class)
class OrderCancelControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private OrderCancellationService orderCancellationService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void cancel_returnsUnauthorized_whenNoUserIsAuthenticated() throws Exception {
        mockMvc.perform(post("/api/orders/20/cancel"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void cancel_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(post("/api/orders/20/cancel"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "client@example.com", roles = "CUSTOMER")
    void cancel_returnsCancelledOrder_whenCustomer() throws Exception {
        when(orderCancellationService.cancel("client@example.com", 20L))
                .thenReturn(new OrderResponse(
                        20L,
                        OrderStatus.CANCELLED,
                        new BigDecimal("40.00"),
                        "12 rue des Fleurs, Oujda",
                        LocalDateTime.now(),
                        List.of(),
                        BigDecimal.ZERO,
                        null));

        mockMvc.perform(post("/api/orders/20/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }
}
