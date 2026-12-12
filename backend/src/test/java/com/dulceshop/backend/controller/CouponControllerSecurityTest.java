package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.CouponResponse;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.CouponService;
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

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest(CouponController.class)
@Import(SecurityConfig.class)
class CouponControllerSecurityTest {

    private static final String BODY = """
            {
              "code": "DULCE10"
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CouponService couponService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    // Un visiteur peut vérifier un code promo avant de commander.
    @Test
    void validate_returnsCoupon_whenAnonymous() throws Exception {
        when(couponService.validate("DULCE10")).thenReturn(new CouponResponse("DULCE10", 10));

        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.discountPercent").value(10));
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void validate_returnsCoupon_whenSeller() throws Exception {
        when(couponService.validate("DULCE10")).thenReturn(new CouponResponse("DULCE10", 10));

        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.discountPercent").value(10));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void validate_returnsCoupon_whenCustomer() throws Exception {
        when(couponService.validate("DULCE10")).thenReturn(new CouponResponse("DULCE10", 10));

        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.discountPercent").value(10));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void validate_returnsBadRequest_whenCodeIsBlank() throws Exception {
        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": ""
                                }
                                """))
                .andExpect(status().isBadRequest());
    }
}
