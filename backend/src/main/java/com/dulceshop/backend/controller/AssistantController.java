package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.AssistantChatRequest;
import com.dulceshop.backend.dto.AssistantChatResponse;
import com.dulceshop.backend.exception.AssistantRateLimitException;
import com.dulceshop.backend.service.AssistantRateLimiter;
import com.dulceshop.backend.service.AssistantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assistant")
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.assistant.enabled", havingValue = "true")
public class AssistantController {

    private final AssistantService assistantService;
    private final AssistantRateLimiter rateLimiter;

    @PostMapping("/chat")
    public AssistantChatResponse chat(
            Authentication authentication,
            @Valid @RequestBody AssistantChatRequest request
    ) {
        // Tous les rôles authentifiés peuvent utiliser l'assistant.
        String userKey = authentication.getName();

        if (!rateLimiter.allow(userKey)) {
            throw new AssistantRateLimitException();
        }

        return assistantService.chat(userKey, request);
    }
}
