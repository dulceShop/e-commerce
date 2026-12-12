package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.AdminUserResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AdminUserService;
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

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(AdminUserController.class)
@Import(SecurityConfig.class)
class AdminUserControllerSecurityTest {

    private static final String BODY = """
            {
              "active": false
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminUserService adminUserService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    private AdminUserResponse user() {
        return new AdminUserResponse(
                5L, "Sara", "Alaoui", "sara@example.com",
                Role.CUSTOMER, true, LocalDateTime.of(2026, 12, 1, 10, 0));
    }

    @Test
    void list_returnsUnauthorized_whenAnonymous() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void list_returnsForbidden_whenCustomer() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void list_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void list_returnsUsers_whenAdmin() throws Exception {
        when(adminUserService.findAll(eq(Role.CUSTOMER), eq("sara"), eq(0), eq(20)))
                .thenReturn(new PageResponse<>(List.of(user()), 0, 20, 1, 1));

        mockMvc.perform(get("/api/admin/users")
                        .param("role", "CUSTOMER")
                        .param("q", "sara"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].email").value("sara@example.com"))
                .andExpect(jsonPath("$.content[0].active").value(true));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void setActive_returnsForbidden_whenCustomer() throws Exception {
        mockMvc.perform(patch("/api/admin/users/5/active")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void setActive_updatesTheAccount_whenAdmin() throws Exception {
        when(adminUserService.setActive(eq(5L), eq(false), any()))
                .thenReturn(new AdminUserResponse(
                        5L, "Sara", "Alaoui", "sara@example.com",
                        Role.CUSTOMER, false, LocalDateTime.of(2026, 12, 1, 10, 0)));

        mockMvc.perform(patch("/api/admin/users/5/active")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void setActive_returnsBadRequest_whenActiveIsMissing() throws Exception {
        mockMvc.perform(patch("/api/admin/users/5/active")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }
}
