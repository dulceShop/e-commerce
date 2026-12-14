package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AdminProductService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(AdminProductController.class)
@Import(SecurityConfig.class)
class AdminProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminProductService adminProductService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    private ProductResponse product(boolean active) {
        return new ProductResponse(
                7L, "Sac Alma", "Description", new BigDecimal("300.00"),
                4, true, active, 5, 2L, "Sacs", "Atelier Sara",
                "/uploads/sac.jpg", null, List.of(), List.of(),
                LocalDateTime.of(2026, 12, 1, 10, 0)
        );
    }

    @Test
    void findAll_returnsUnauthorized_whenVisitorIsAnonymous() throws Exception {
        mockMvc.perform(get("/api/admin/products"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void findAll_returnsForbidden_whenRoleIsCustomer() throws Exception {
        mockMvc.perform(get("/api/admin/products"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void findAll_returnsProducts_whenRoleIsAdmin() throws Exception {
        when(adminProductService.findAll(0, 50))
                .thenReturn(new PageResponse<>(List.of(product(false)), 0, 50, 1, 1));

        mockMvc.perform(get("/api/admin/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].sellerName").value("Atelier Sara"))
                .andExpect(jsonPath("$.content[0].active").value(false));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void setActive_returnsUpdatedProduct() throws Exception {
        when(adminProductService.setActive(anyLong(), anyBoolean()))
                .thenReturn(product(true));

        mockMvc.perform(patch("/api/admin/products/7/active")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"active\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(true));

        // Vérifie que le service reçoit bien la valeur demandée.
        org.mockito.Mockito.verify(adminProductService).setActive(7L, true);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void setActive_returnsBadRequest_whenActiveIsMissing() throws Exception {
        mockMvc.perform(patch("/api/admin/products/7/active")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }
}
