package com.dulceshop.backend.config;

import com.dulceshop.backend.service.GithubEmailClient;
import com.dulceshop.backend.service.OAuth2AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.OAuth2AccessToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Map;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OAuth2LoginSuccessHandlerTest {

    @Mock
    private OAuth2AuthService oauth2AuthService;

    @Mock
    private OAuth2AuthorizedClientService authorizedClientService;

    @Mock
    private GithubEmailClient githubEmailClient;

    @Mock
    private HttpServletRequest request;

    @Mock
    private HttpServletResponse response;

    @Mock
    private OAuth2AuthenticationToken authentication;

    @Mock
    private OAuth2User principal;

    @Mock
    private OAuth2AuthorizedClient authorizedClient;

    @Mock
    private OAuth2AccessToken accessToken;

    private OAuth2LoginSuccessHandler handler;

    @BeforeEach
    void setUp() {
        handler = new OAuth2LoginSuccessHandler(oauth2AuthService, authorizedClientService, githubEmailClient);
        ReflectionTestUtils.setField(handler, "frontendBaseUrl", "http://localhost:5173");
    }

    @Test
    void githubSansEmail_utiliseEmailPrimaireVerifieDuJeton() throws Exception {
        when(authentication.getAuthorizedClientRegistrationId()).thenReturn("github");
        when(authentication.getName()).thenReturn("octo");
        when(authentication.getPrincipal()).thenReturn(principal);
        when(principal.getAttributes()).thenReturn(Map.of("login", "octo", "name", "Octo Cat"));

        when(authorizedClientService.loadAuthorizedClient("github", "octo")).thenReturn(authorizedClient);
        when(authorizedClient.getAccessToken()).thenReturn(accessToken);
        when(accessToken.getTokenValue()).thenReturn("github-access-token");
        when(githubEmailClient.fetchPrimaryVerifiedEmail("github-access-token")).thenReturn("octo@example.com");
        when(oauth2AuthService.loginOrCreate("octo@example.com", "Octo", "Cat")).thenReturn("jwt-token");

        handler.onAuthenticationSuccess(request, response, authentication);

        verify(githubEmailClient).fetchPrimaryVerifiedEmail("github-access-token");
        verify(oauth2AuthService).loginOrCreate("octo@example.com", "Octo", "Cat");
        verify(response).sendRedirect("http://localhost:5173/connexion/oauth2#token=jwt-token");
    }

    @Test
    void githubAvecEmail_neAppellePasApiEmails() throws Exception {
        when(authentication.getAuthorizedClientRegistrationId()).thenReturn("github");
        when(authentication.getPrincipal()).thenReturn(principal);
        when(principal.getAttributes()).thenReturn(Map.of(
                "email", "octo@example.com",
                "login", "octo",
                "name", "Octo Cat"
        ));
        when(oauth2AuthService.loginOrCreate("octo@example.com", "Octo", "Cat")).thenReturn("jwt-token");

        handler.onAuthenticationSuccess(request, response, authentication);

        verify(githubEmailClient, never()).fetchPrimaryVerifiedEmail(org.mockito.ArgumentMatchers.any());
        verify(authorizedClientService, never()).loadAuthorizedClient(org.mockito.ArgumentMatchers.any(), org.mockito.ArgumentMatchers.any());
        verify(response).sendRedirect("http://localhost:5173/connexion/oauth2#token=jwt-token");
    }

    @Test
    void githubSansEmailTrouve_redirigeVersErreurOauth() throws Exception {
        when(authentication.getAuthorizedClientRegistrationId()).thenReturn("github");
        when(authentication.getName()).thenReturn("octo");
        when(authentication.getPrincipal()).thenReturn(principal);
        when(principal.getAttributes()).thenReturn(Map.of("login", "octo"));

        when(authorizedClientService.loadAuthorizedClient("github", "octo")).thenReturn(authorizedClient);
        when(authorizedClient.getAccessToken()).thenReturn(accessToken);
        when(accessToken.getTokenValue()).thenReturn("github-access-token");
        when(githubEmailClient.fetchPrimaryVerifiedEmail("github-access-token")).thenReturn(null);
        when(oauth2AuthService.loginOrCreate(null, "octo", "OAuth"))
                .thenThrow(new com.dulceshop.backend.exception.BadRequestException("L'adresse e-mail du compte OAuth est requise."));

        handler.onAuthenticationSuccess(request, response, authentication);

        verify(response).sendRedirect(
                "http://localhost:5173/connexion?oauthError=Connexion+OAuth+impossible.+Verifiez+votre+compte."
        );
    }
}
