package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AssistantChatRequest(
        @NotBlank(message = "Le message est obligatoire.")
        @Size(max = 500, message = "Le message ne doit pas depasser 500 caracteres.")
        String message,

        @Size(max = 64, message = "Identifiant de conversation invalide.")
        @Pattern(regexp = "[A-Za-z0-9_-]*", message = "Identifiant de conversation invalide.")
        String conversationId
) {
}
