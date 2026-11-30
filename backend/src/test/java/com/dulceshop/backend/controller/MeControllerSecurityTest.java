package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.AddressResponse;
import com.dulceshop.backend.dto.ProfileResponse;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AddressService;
import com.dulceshop.backend.service.JwtService;
import com.dulceshop.backend.service.UserProfileService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@WebMvcTest({MeController.class, AddressController.class})
@Import(SecurityConfig.class)
class MeControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserProfileService userProfileService;

    @MockitoBean
    private AddressService addressService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void getProfile_returnsUnauthorized_whenNoUserIsAuthenticated() throws Exception {
        mockMvc.perform(get("/api/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "vendeur@example.com", roles = "SELLER")
    void getProfile_isAvailableToAnyAuthenticatedRole() throws Exception {
        when(userProfileService.getProfile("vendeur@example.com"))
                .thenReturn(new ProfileResponse(
                        2L, "Vendeur", "Test", "vendeur@example.com", null, Role.SELLER));

        mockMvc.perform(get("/api/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("SELLER"));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void changePassword_returnsBadRequest_whenNewPasswordIsTooShort() throws Exception {
        mockMvc.perform(put("/api/me/password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "currentPassword": "ancien-mdp",
                                  "newPassword": "court"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "SELLER")
    void addresses_returnsForbidden_whenSeller() throws Exception {
        mockMvc.perform(get("/api/me/addresses"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "client@example.com", roles = "CUSTOMER")
    void addresses_returnsList_whenCustomer() throws Exception {
        when(addressService.findMine("client@example.com"))
                .thenReturn(List.of(new AddressResponse(
                        1L, "12 rue des Fleurs", "Oujda", "60000", "Maroc", true)));

        mockMvc.perform(get("/api/me/addresses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].primary").value(true));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void addAddress_returnsBadRequest_whenStreetIsBlank() throws Exception {
        mockMvc.perform(post("/api/me/addresses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "street": "",
                                  "city": "Oujda",
                                  "postalCode": "60000",
                                  "country": "Maroc"
                                }
                                """))
                .andExpect(status().isBadRequest());
    }
}
