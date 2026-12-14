package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.AdminUserResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.UserActiveRequest;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.service.AdminUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    @GetMapping
    public PageResponse<AdminUserResponse> findAll(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return adminUserService.findAll(role, q, page, size);
    }

    @PatchMapping("/{id}/active")
    public AdminUserResponse setActive(
            @PathVariable Long id,
            @Valid @RequestBody UserActiveRequest request,
            Authentication authentication
    ) {
        return adminUserService.setActive(id, request.active(), authentication.getName());
    }
}
