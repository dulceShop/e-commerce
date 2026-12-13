package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.AdminCouponResponse;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AdminCouponService;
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
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(AdminCouponController.class)
@Import(SecurityConfig.class)
class AdminCouponControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminCouponService adminCouponService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    private AdminCouponResponse coupon() {
        return new AdminCouponResponse(
                1L, "DULCE10", 10, true, null,
                LocalDateTime.of(2026, 12, 1, 10, 0)
        );
    }

    @Test
    void findAll_returnsUnauthorized_whenVisitorIsAnonymous() throws Exception {
        mockMvc.perform(get("/api/admin/coupons"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void findAll_returnsForbidden_whenRoleIsCustomer() throws Exception {
        mockMvc.perform(get("/api/admin/coupons"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void findAll_returnsCoupons_whenRoleIsAdmin() throws Exception {
        when(adminCouponService.findAll()).thenReturn(List.of(coupon()));

        mockMvc.perform(get("/api/admin/coupons"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("DULCE10"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void create_returnsCreated_whenRoleIsAdmin() throws Exception {
        when(adminCouponService.create(any())).thenReturn(coupon());

        mockMvc.perform(post("/api/admin/coupons")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "dulce10",
                                  "discountPercent": 10
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("DULCE10"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void create_returnsBadRequest_whenPercentageIsOutOfRange() throws Exception {
        mockMvc.perform(post("/api/admin/coupons")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "ZERO",
                                  "discountPercent": 0
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void setActive_returnsUpdatedCoupon() throws Exception {
        when(adminCouponService.setActive(1L, false)).thenReturn(
                new AdminCouponResponse(
                        1L, "DULCE10", 10, false, null,
                        LocalDateTime.of(2026, 12, 1, 10, 0)
                )
        );

        mockMvc.perform(patch("/api/admin/coupons/1/active")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"active\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }
}
