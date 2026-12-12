package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.AdminOrderResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AdminOrderService;
import com.dulceshop.backend.service.JwtService;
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

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(AdminOrderController.class)
@Import(SecurityConfig.class)
class AdminOrderControllerSecurityTest {

    private static final String BODY = """
            {
              "status": "PREPARING"
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminOrderService adminOrderService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    private AdminOrderResponse order(OrderStatus status) {
        return new AdminOrderResponse(
                7L, "Sara Alaoui", "sara@example.com", false, status,
                new BigDecimal("120.00"), BigDecimal.ZERO, null, 1,
                LocalDateTime.of(2026, 12, 1, 10, 0));
    }

    @Test
    void list_returnsUnauthorized_whenAnonymous() throws Exception {
        mockMvc.perform(get("/api/admin/orders"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void list_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(get("/api/admin/orders"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void list_returnsForbidden_whenCustomer() throws Exception {
        mockMvc.perform(get("/api/admin/orders"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void list_returnsOrders_whenAdmin() throws Exception {
        when(adminOrderService.findAll(eq(OrderStatus.PAID), eq(0), eq(20)))
                .thenReturn(new PageResponse<>(List.of(order(OrderStatus.PAID)), 0, 20, 1, 1));

        mockMvc.perform(get("/api/admin/orders").param("status", "PAID"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].customerEmail").value("sara@example.com"))
                .andExpect(jsonPath("$.content[0].status").value("PAID"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void list_returnsBadRequest_whenStatusIsUnknown() throws Exception {
        mockMvc.perform(get("/api/admin/orders").param("status", "TELEPORTED"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void updateStatus_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(patch("/api/admin/orders/7/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateStatus_advancesTheOrder_whenAdmin() throws Exception {
        when(adminOrderService.updateStatus(7L, "PREPARING"))
                .thenReturn(order(OrderStatus.PREPARING));

        mockMvc.perform(patch("/api/admin/orders/7/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PREPARING"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateStatus_returnsBadRequest_whenStatusIsBlank() throws Exception {
        mockMvc.perform(patch("/api/admin/orders/7/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"\"}"))
                .andExpect(status().isBadRequest());
    }
}
