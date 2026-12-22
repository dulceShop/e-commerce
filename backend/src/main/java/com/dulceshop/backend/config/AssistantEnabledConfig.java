package com.dulceshop.backend.config;

import com.dulceshop.backend.service.AssistantCatalogTools;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// Le ChatClient est construit à partir du builder auto-configuré par Spring AI :
// le fournisseur (Ollama par défaut) reste remplaçable par configuration.
@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "app.assistant.enabled", havingValue = "true")
public class AssistantEnabledConfig {

    @Bean
    ChatClient assistantChatClient(ChatClient.Builder builder, AssistantCatalogTools catalogTools) {
        return builder.defaultTools(catalogTools).build();
    }
}
