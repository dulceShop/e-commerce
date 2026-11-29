package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.PaymentRequest;
import com.dulceshop.backend.dto.PaymentResponse;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.PaymentMethod;
import com.dulceshop.backend.entity.PaymentStatus;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.JwtService;
import com.dulceshop.backend.service.PaymentService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(PaymentController.class)
@Import(SecurityConfig.class)
class PaymentControllerSecurityTest {

    private static final String BODY = """
            {
              "method": "CARD"
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PaymentService paymentService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void pay_returnsUnauthorized_whenNoUserIsAuthenticated() throws Exception {
        mockMvc.perform(post("/api/orders/20/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void pay_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(post("/api/orders/20/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "client@example.com", roles = "CUSTOMER")
    void pay_returnsCreated_whenCustomer() throws Exception {
        when(paymentService.pay(eq("client@example.com"), eq(20L), any(PaymentRequest.class)))
                .thenReturn(new PaymentResponse(
                        1L,
                        "PAY-ABC",
                        new BigDecimal("40.00"),
                        "MAD",
                        PaymentMethod.CARD,
                        PaymentStatus.SUCCESSFUL,
                        OrderStatus.PAID,
                        LocalDateTime.now()));

        mockMvc.perform(post("/api/orders/20/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SUCCESSFUL"))
                .andExpect(jsonPath("$.orderStatus").value("PAID"));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void pay_returnsBadRequest_whenMethodIsMissing() throws Exception {
        mockMvc.perform(post("/api/orders/20/payments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }
}
