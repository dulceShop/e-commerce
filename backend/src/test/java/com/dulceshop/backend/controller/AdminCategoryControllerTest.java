package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.CategoryResponse;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.CategoryService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(AdminCategoryController.class)
@Import(SecurityConfig.class)
class AdminCategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CategoryService categoryService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void create_returnsUnauthorized_whenVisitorIsAnonymous() throws Exception {
        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Sacs\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void create_returnsForbidden_whenRoleIsCustomer() throws Exception {
        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Sacs\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void create_returnsCreated_whenRoleIsAdmin() throws Exception {
        when(categoryService.create(any()))
                .thenReturn(new CategoryResponse(12L, "Sacs", "Sacs à main"));

        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Sacs\",\"description\":\"Sacs à main\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(12))
                .andExpect(jsonPath("$.name").value("Sacs"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void create_returnsBadRequest_whenNameIsBlank() throws Exception {
        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"   \"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void update_returnsOk_whenRoleIsAdmin() throws Exception {
        when(categoryService.update(any(), any()))
                .thenReturn(new CategoryResponse(3L, "Maroquinerie", null));

        mockMvc.perform(put("/api/admin/categories/3")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Maroquinerie\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Maroquinerie"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void delete_returnsNoContent_whenRoleIsAdmin() throws Exception {
        mockMvc.perform(delete("/api/admin/categories/3"))
                .andExpect(status().isNoContent());
    }
}
