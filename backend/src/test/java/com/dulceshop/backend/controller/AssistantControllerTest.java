package com.dulceshop.backend.controller;

import com.dulceshop.backend.config.SecurityConfig;
import com.dulceshop.backend.dto.AssistantChatResponse;
import com.dulceshop.backend.exception.AssistantUnavailableException;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.service.AssistantRateLimiter;
import com.dulceshop.backend.service.AssistantService;
import com.dulceshop.backend.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@TestPropertySource(properties = "app.assistant.enabled=true")
@WebMvcTest(AssistantController.class)
@Import(SecurityConfig.class)
class AssistantControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AssistantService assistantService;

    @MockitoBean
    private AssistantRateLimiter rateLimiter;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    void chat_returnsUnauthorized_whenNoUserIsAuthenticated() throws Exception {
        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Bonjour\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "user@example.com", roles = "SELLER")
    void chat_returnsOk_forAnyAuthenticatedRole() throws Exception {
        when(rateLimiter.allow("user@example.com")).thenReturn(true);
        when(assistantService.chat(eq("user@example.com"), any()))
                .thenReturn(new AssistantChatResponse("Bonjour, voici nos sacs.", "conv-1"));

        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Quels sacs avez-vous ?\",\"conversationId\":\"conv-1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reply").value("Bonjour, voici nos sacs."))
                .andExpect(jsonPath("$.conversationId").value("conv-1"));
    }

    @Test
    @WithMockUser(username = "user@example.com", roles = "CUSTOMER")
    void chat_returnsBadRequest_whenMessageIsBlank() throws Exception {
        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"   \"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "user@example.com", roles = "CUSTOMER")
    void chat_returnsBadRequest_whenMessageExceeds500Characters() throws Exception {
        String longMessage = "a".repeat(501);

        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"" + longMessage + "\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "user@example.com", roles = "CUSTOMER")
    void chat_returnsTooManyRequests_whenRateLimitIsReached() throws Exception {
        when(rateLimiter.allow("user@example.com")).thenReturn(false);

        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Bonjour\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    @WithMockUser(username = "user@example.com", roles = "ADMIN")
    void chat_returnsServiceUnavailable_whenModelIsUnreachable() throws Exception {
        when(rateLimiter.allow("user@example.com")).thenReturn(true);
        when(assistantService.chat(eq("user@example.com"), any()))
                .thenThrow(new AssistantUnavailableException());

        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Bonjour\"}"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("L'assistant est momentanément indisponible. Réessayez dans quelques instants."));
    }
}
