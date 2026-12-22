package com.dulceshop.backend.service;

import org.springframework.ai.chat.messages.Message;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

// Fenêtre de conversation bornée, en mémoire, isolée par utilisateur et conversation.
@Component
@ConditionalOnProperty(name = "app.assistant.enabled", havingValue = "true")
public class AssistantMemory {

    private static final int MAX_MESSAGES = 6;
    private static final int MAX_CONVERSATIONS = 200;

    private final ConcurrentHashMap<String, List<Message>> conversations = new ConcurrentHashMap<>();

    public List<Message> history(String key) {
        return conversations.getOrDefault(key, List.of()).stream().toList();
    }

    public void append(String key, Message userMessage, Message assistantMessage) {
        if (conversations.size() >= MAX_CONVERSATIONS && !conversations.containsKey(key)) {
            return;
        }

        conversations.compute(key, (ignored, existing) -> {
            List<Message> window = new ArrayList<>(
                    existing == null ? List.of() : existing
            );
            window.add(userMessage);
            window.add(assistantMessage);
            if (window.size() > MAX_MESSAGES) {
                window = new ArrayList<>(window.subList(window.size() - MAX_MESSAGES, window.size()));
            }
            return List.copyOf(window);
        });
    }
}
