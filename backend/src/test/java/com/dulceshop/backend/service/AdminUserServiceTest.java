package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminUserResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.UserNotFoundException;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminUserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AdminUserService adminUserService;

    private User client;

    @BeforeEach
    void setUp() {
        client = new User();
        client.setFirstName("Sara");
        client.setLastName("Alaoui");
        client.setEmail("sara@example.com");
        client.setRole(Role.CUSTOMER);
        client.setActive(true);
    }

    @Test
    void findAll_searchesEveryAccount_whenNoRole() {
        when(userRepository.search(any(), any()))
                .thenReturn(new PageImpl<>(List.of(client), PageRequest.of(0, 20), 1));

        PageResponse<AdminUserResponse> result = adminUserService.findAll(null, " sara ", 0, 20);

        assertEquals(1, result.totalElements());
        assertEquals("sara@example.com", result.content().get(0).email());
        verify(userRepository).search(org.mockito.ArgumentMatchers.eq("sara"), any());
    }

    @Test
    void findAll_filtersByRole_whenRoleGiven() {
        when(userRepository.searchByRole(any(), any(), any()))
                .thenReturn(new PageImpl<>(List.of(client), PageRequest.of(0, 20), 1));

        adminUserService.findAll(Role.CUSTOMER, null, 0, 20);

        verify(userRepository).searchByRole(
                org.mockito.ArgumentMatchers.eq(Role.CUSTOMER),
                org.mockito.ArgumentMatchers.eq(""),
                any());
        verify(userRepository, never()).search(any(), any());
    }

    @Test
    void setActive_suspendsAnAccount() {
        when(userRepository.findById(5L)).thenReturn(Optional.of(client));

        AdminUserResponse response = adminUserService.setActive(5L, false, "admin@example.com");

        assertFalse(response.active());
        assertFalse(client.isActive());
    }

    @Test
    void setActive_reactivatesAnAccount() {
        client.setActive(false);
        when(userRepository.findById(5L)).thenReturn(Optional.of(client));

        AdminUserResponse response = adminUserService.setActive(5L, true, "admin@example.com");

        assertTrue(response.active());
    }

    @Test
    void setActive_refusesToSuspendTheCurrentAdmin() {
        User admin = new User();
        admin.setEmail("admin@example.com");
        admin.setRole(Role.ADMIN);
        admin.setActive(true);
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        assertThrows(BadRequestException.class,
                () -> adminUserService.setActive(1L, false, "ADMIN@example.com"));
        assertTrue(admin.isActive());
    }

    @Test
    void setActive_throws_whenUserDoesNotExist() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(UserNotFoundException.class,
                () -> adminUserService.setActive(99L, false, "admin@example.com"));
    }
}
