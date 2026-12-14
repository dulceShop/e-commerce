package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminUserResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.UserNotFoundException;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> findAll(Role role, String query, int page, int size) {
        PageRequest pageRequest = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE)
        );
        String text = query == null ? "" : query.trim();

        var users = role == null
                ? userRepository.search(text, pageRequest)
                : userRepository.searchByRole(role, text, pageRequest);

        return PageResponse.from(users.map(AdminUserResponse::from));
    }

    // Un compte suspendu ne peut plus se connecter (voir AuthService et
    // JwtAuthenticationFilter). L'administrateur ne peut pas se suspendre
    // lui-même, pour ne pas se retrouver sans accès.
    @Transactional
    public AdminUserResponse setActive(Long userId, boolean active, String currentEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        if (!active && user.getEmail().equalsIgnoreCase(currentEmail)) {
            throw new BadRequestException("You cannot suspend your own account");
        }

        user.setActive(active);

        return AdminUserResponse.from(user);
    }
}
