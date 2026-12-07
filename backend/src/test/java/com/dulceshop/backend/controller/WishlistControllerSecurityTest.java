package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.JwtService;
import com.dulceshop.backend.service.WishlistService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(WishlistController.class)
@Import(SecurityConfig.class)
class WishlistControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private WishlistService wishlistService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void findMine_returnsUnauthorized_whenNoUserIsAuthenticated() throws Exception {
        mockMvc.perform(get("/api/wishlist"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void findMine_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(get("/api/wishlist"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "client@example.com", roles = "CUSTOMER")
    void findMine_returnsFavorites_whenCustomer() throws Exception {
        when(wishlistService.findMine("client@example.com")).thenReturn(List.of());

        mockMvc.perform(get("/api/wishlist"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    @WithMockUser(username = "client@example.com", roles = "CUSTOMER")
    void remove_returnsNoContent_whenCustomer() throws Exception {
        mockMvc.perform(delete("/api/wishlist/6"))
                .andExpect(status().isNoContent());

        verify(wishlistService).remove("client@example.com", 6L);
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void add_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(post("/api/wishlist/6"))
                .andExpect(status().isForbidden());
    }
}
