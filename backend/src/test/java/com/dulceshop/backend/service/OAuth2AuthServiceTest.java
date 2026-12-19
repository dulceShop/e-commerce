package com.dulceshop.backend.service;

import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OAuth2AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private OAuth2AuthService oAuth2AuthService;

    @Test
    void loginOrCreate_attachesExistingUserByEmail() {
        User existing = user("Admin@DulceShop.example");
        when(userRepository.findByEmail("admin@dulceshop.example")).thenReturn(Optional.of(existing));
        when(jwtService.generateToken("Admin@DulceShop.example")).thenReturn("jwt-existing");

        String token = oAuth2AuthService.loginOrCreate("  Admin@DulceShop.example ", "Admin", "User");

        assertEquals("jwt-existing", token);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void loginOrCreate_createsCustomerWhenEmailIsUnknown() {
        when(userRepository.findByEmail("new@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-random-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtService.generateToken("new@example.com")).thenReturn("jwt-new");

        String token = oAuth2AuthService.loginOrCreate("new@example.com", "New", "Customer");

        assertEquals("jwt-new", token);
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertEquals("new@example.com", captor.getValue().getEmail());
        assertEquals("New", captor.getValue().getFirstName());
        assertEquals("Customer", captor.getValue().getLastName());
        assertEquals(Role.CUSTOMER, captor.getValue().getRole());
        assertEquals("encoded-random-password", captor.getValue().getPasswordHash());
    }

    @Test
    void loginOrCreate_rejectsInactiveUser() {
        User inactive = user("old@example.com");
        inactive.setActive(false);
        when(userRepository.findByEmail("old@example.com")).thenReturn(Optional.of(inactive));

        assertThrows(BadRequestException.class,
                () -> oAuth2AuthService.loginOrCreate("old@example.com", "Old", "User"));
        verify(jwtService, never()).generateToken(anyString());
    }

    @Test
    void loginOrCreate_rejectsMissingEmail() {
        assertThrows(BadRequestException.class,
                () -> oAuth2AuthService.loginOrCreate("  ", "No", "Email"));
        verify(userRepository, never()).findByEmail(anyString());
    }

    private User user(String email) {
        User user = new User();
        user.setEmail(email);
        user.setFirstName("First");
        user.setLastName("Last");
        user.setPasswordHash("hash");
        user.setRole(Role.CUSTOMER);
        user.setActive(true);
        return user;
    }
}
