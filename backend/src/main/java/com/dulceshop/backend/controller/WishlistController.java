package com.dulceshop.backend.controller;

import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Wishlist", description = "Favoris du client connecté")
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    @Operation(summary = "Lister mes produits favoris")
    @GetMapping
    public List<ProductResponse> findMine(Authentication authentication) {
        return wishlistService.findMine(authentication.getName());
    }

    @Operation(summary = "Ajouter un produit à mes favoris")
    @PostMapping("/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse add(
            Authentication authentication,
            @PathVariable Long productId
    ) {
        return wishlistService.add(authentication.getName(), productId);
    }

    @Operation(summary = "Retirer un produit de mes favoris")
    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(
            Authentication authentication,
            @PathVariable Long productId
    ) {
        wishlistService.remove(authentication.getName(), productId);
    }
}
