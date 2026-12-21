package com.dulceshop.backend.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class GithubEmailClient {

    private final RestClient restClient;

    public GithubEmailClient(ObjectProvider<RestClient.Builder> builderProvider) {
        RestClient.Builder builder = builderProvider.getIfAvailable(RestClient::builder);
        this.restClient = builder.baseUrl("https://api.github.com").build();
    }

    public String fetchPrimaryVerifiedEmail(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            return null;
        }

        List<Map<String, Object>> emails = restClient.get()
                .uri("/user/emails")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .header(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

        if (emails == null) {
            return null;
        }

        return emails.stream()
                .filter(entry -> Boolean.TRUE.equals(entry.get("primary")))
                .filter(entry -> Boolean.TRUE.equals(entry.get("verified")))
                .map(entry -> entry.get("email"))
                .filter(String.class::isInstance)
                .map(String.class::cast)
                .filter(email -> !email.isBlank())
                .findFirst()
                .orElse(null);
    }
}
