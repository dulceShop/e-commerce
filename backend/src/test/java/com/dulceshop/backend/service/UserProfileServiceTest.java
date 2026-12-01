package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.ChangePasswordRequest;
import com.dulceshop.backend.dto.ProfileResponse;
import com.dulceshop.backend.dto.UpdateProfileRequest;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserProfileServiceTest {

    private static final String EMAIL = "client@example.com";

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserProfileService userProfileService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setFirstName("Ancien");
        user.setLastName("Nom");
        user.setEmail(EMAIL);
        user.setPhone("0600000000");
        user.setPasswordHash("hash-actuel");
        user.setRole(Role.CUSTOMER);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
    }

    @Test
    void update_trimsNames_andKeepsEmailAndRole() {
        ProfileResponse response = userProfileService.update(
                EMAIL, new UpdateProfileRequest("  Soukaina ", " El Garni ", " 0612345678 "));

        assertEquals("Soukaina", response.firstName());
        assertEquals("El Garni", response.lastName());
        assertEquals("0612345678", response.phone());
        assertEquals(EMAIL, response.email());
        assertEquals(Role.CUSTOMER, response.role());
    }

    @Test
    void update_setsPhoneToNull_whenPhoneIsBlank() {
        userProfileService.update(EMAIL, new UpdateProfileRequest("Soukaina", "El Garni", "   "));

        assertNull(user.getPhone());
    }

    @Test
    void changePassword_encodesNewPassword_whenCurrentPasswordIsCorrect() {
        when(passwordEncoder.matches("ancien-mdp", "hash-actuel")).thenReturn(true);
        when(passwordEncoder.encode("nouveau-mdp-123")).thenReturn("nouveau-hash");

        userProfileService.changePassword(
                EMAIL, new ChangePasswordRequest("ancien-mdp", "nouveau-mdp-123"));

        assertEquals("nouveau-hash", user.getPasswordHash());
    }

    @Test
    void changePassword_throwsException_whenCurrentPasswordIsWrong() {
        when(passwordEncoder.matches("mauvais", "hash-actuel")).thenReturn(false);

        assertThrows(BadRequestException.class,
                () -> userProfileService.changePassword(
                        EMAIL, new ChangePasswordRequest("mauvais", "nouveau-mdp-123")));

        assertEquals("hash-actuel", user.getPasswordHash());
        verify(passwordEncoder, never()).encode(org.mockito.ArgumentMatchers.anyString());
    }
}
