package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.entity.WishlistItem;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.ProductNotFoundException;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
import com.dulceshop.backend.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    // Favoris du client, du plus récent au plus ancien (les produits désactivés sont masqués).
    @Transactional(readOnly = true)
    public List<ProductResponse> findMine(String email) {
        User user = findCustomer(email);

        List<Product> products = wishlistItemRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(WishlistItem::getProduct)
                .filter(Product::isActive)
                .toList();

        return productService.toResponses(products);
    }

    // Ajouter un favori : sans effet si le produit y est déjà.
    @Transactional
    public ProductResponse add(String email, Long productId) {
        User user = findCustomer(email);

        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ProductNotFoundException(productId));

        if (!wishlistItemRepository.existsByUserIdAndProductId(user.getId(), productId)) {
            WishlistItem item = new WishlistItem();
            item.setUser(user);
            item.setProduct(product);
            wishlistItemRepository.save(item);
        }

        return productService.toResponses(List.of(product)).get(0);
    }

    // Retirer un favori : sans effet si le produit n'y est pas.
    @Transactional
    public void remove(String email, Long productId) {
        User user = findCustomer(email);

        wishlistItemRepository.deleteByUserIdAndProductId(user.getId(), productId);
    }

    private User findCustomer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email));

        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Only customers have a wishlist");
        }

        return user;
    }
}
