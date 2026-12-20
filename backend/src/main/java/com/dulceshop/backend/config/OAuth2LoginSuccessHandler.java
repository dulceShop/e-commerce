package com.dulceshop.backend.config;

import com.dulceshop.backend.service.GithubEmailClient;
import com.dulceshop.backend.service.OAuth2AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final OAuth2AuthService oauth2AuthService;
    private final OAuth2AuthorizedClientService authorizedClientService;
    private final GithubEmailClient githubEmailClient;

    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {
        try {
            OAuth2AuthenticationToken auth = (OAuth2AuthenticationToken) authentication;
            String registrationId = auth.getAuthorizedClientRegistrationId();
            Map<String, Object> attrs = auth.getPrincipal().getAttributes();

            String email = extractEmail(registrationId, attrs);
            if ((email == null || email.isBlank()) && "github".equals(registrationId)) {
                email = fetchGithubEmail(auth);
            }
            String firstName = extractFirstName(registrationId, attrs);
            String lastName = extractLastName(registrationId, attrs);

            String token = oauth2AuthService.loginOrCreate(email, firstName, lastName);
            String target = frontendBaseUrl.replaceAll("/$", "")
                    + "/connexion/oauth2#token=" + URLEncoder.encode(token, StandardCharsets.UTF_8);
            response.sendRedirect(target);
        } catch (Exception ex) {
            String target = frontendBaseUrl.replaceAll("/$", "")
                    + "/connexion?oauthError=" + URLEncoder.encode(
                    "Connexion OAuth impossible. Verifiez votre compte.", StandardCharsets.UTF_8);
            response.sendRedirect(target);
        }
    }

    private String fetchGithubEmail(OAuth2AuthenticationToken auth) {
        OAuth2AuthorizedClient client = authorizedClientService.loadAuthorizedClient(
                auth.getAuthorizedClientRegistrationId(),
                auth.getName()
        );
        if (client == null || client.getAccessToken() == null) {
            return null;
        }
        return githubEmailClient.fetchPrimaryVerifiedEmail(client.getAccessToken().getTokenValue());
    }

    private String extractEmail(String registrationId, Map<String, Object> attrs) {
        Object email = attrs.get("email");
        if (email instanceof String s && !s.isBlank()) {
            return s;
        }
        return null;
    }

    private String extractFirstName(String registrationId, Map<String, Object> attrs) {
        Object given = attrs.get("given_name");
        if (given instanceof String s && !s.isBlank()) {
            return s;
        }
        String name = asString(attrs.get("name"));
        if (name != null) {
            String[] parts = name.trim().split("\\s+", 2);
            return parts[0];
        }
        String login = asString(attrs.get("login"));
        return login != null ? login : "Utilisateur";
    }

    private String extractLastName(String registrationId, Map<String, Object> attrs) {
        Object family = attrs.get("family_name");
        if (family instanceof String s && !s.isBlank()) {
            return s;
        }
        String name = asString(attrs.get("name"));
        if (name != null) {
            String[] parts = name.trim().split("\\s+", 2);
            if (parts.length > 1 && !parts[1].isBlank()) {
                return parts[1];
            }
        }
        return "OAuth";
    }

    private String asString(Object value) {
        if (value instanceof String s && !s.isBlank()) {
            return s;
        }
        return null;
    }
}
