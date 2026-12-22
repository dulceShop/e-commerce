package com.dulceshop.backend.controller;

import com.dulceshop.backend.exception.ErrorResponse;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

// Répond 503 tant que l'assistant n'est pas activé, pour éviter un 404 peu clair.
@RestController
@RequestMapping("/api/assistant")
@ConditionalOnProperty(name = "app.assistant.enabled", havingValue = "false", matchIfMissing = true)
public class AssistantDisabledController {

    @PostMapping("/chat")
    public ResponseEntity<ErrorResponse> chat() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(
                new ErrorResponse(
                        LocalDateTime.now(),
                        HttpStatus.SERVICE_UNAVAILABLE.value(),
                        HttpStatus.SERVICE_UNAVAILABLE.getReasonPhrase(),
                        "L'assistant est désactivé sur cette installation.",
                        null
                )
        );
    }
}
