package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.CreateOrderRequest;
import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.JwtService;
import com.dulceshop.backend.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(OrderController.class)
@Import(SecurityConfig.class)
class OrderControllerSecurityTest {

    private static final String BODY = """
            {
              "shippingAddress": "12 rue des Fleurs, Oujda"
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private OrderService orderService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void create_returnsUnauthorized_whenNoUserIsAuthenticated() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void create_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "client@example.com", roles = "CUSTOMER")
    void create_returnsCreated_whenCustomer() throws Exception {
        when(orderService.create(eq("client@example.com"), any(CreateOrderRequest.class)))
                .thenReturn(new OrderResponse(
                        1L,
                        OrderStatus.PENDING_PAYMENT,
                        new BigDecimal("40.00"),
                        "12 rue des Fleurs, Oujda",
                        LocalDateTime.now(),
                        List.of(),
                        BigDecimal.ZERO,
                        null));

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_PAYMENT"));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void create_returnsBadRequest_whenAddressIsBlank() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "shippingAddress": ""
                                }
                                """))
                .andExpect(status().isBadRequest());
    }
}
