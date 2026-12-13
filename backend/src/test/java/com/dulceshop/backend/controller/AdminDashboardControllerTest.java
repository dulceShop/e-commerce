package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.AdminDashboardResponse;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AdminDashboardService;
import com.dulceshop.backend.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(AdminDashboardController.class)
@Import(SecurityConfig.class)
class AdminDashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminDashboardService adminDashboardService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void get_returnsUnauthorized_whenVisitorIsAnonymous() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void get_returnsForbidden_whenRoleIsCustomer() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void get_returnsDashboard_whenRoleIsAdmin() throws Exception {
        when(adminDashboardService.get()).thenReturn(new AdminDashboardResponse(
                new BigDecimal("1500.00"),
                12,
                8,
                3,
                List.of(new AdminDashboardResponse.BestProduct(
                        "Sac Alma", 4, new BigDecimal("1200.00")
                )),
                List.of()
        ));

        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.revenue").value(1500.00))
                .andExpect(jsonPath("$.ordersCount").value(12))
                .andExpect(jsonPath("$.customersCount").value(8))
                .andExpect(jsonPath("$.sellersCount").value(3))
                .andExpect(jsonPath("$.bestProducts[0].name").value("Sac Alma"));
    }
}
