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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WishlistServiceTest {

    private static final String EMAIL = "client@example.com";

    @Mock
    private WishlistItemRepository wishlistItemRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProductService productService;

    @InjectMocks
    private WishlistService wishlistService;

    private User customer;
    private Product product;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setEmail(EMAIL);
        customer.setRole(Role.CUSTOMER);

        product = new Product();
        product.setId(6L);
        product.setName("Robe d'été");
        product.setPrice(new BigDecimal("300.00"));
        product.setStockQuantity(5);
        product.setActive(true);
    }

    private void asCustomer() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
    }

    private WishlistItem itemFor(Product favorite) {
        WishlistItem item = new WishlistItem();
        item.setUser(customer);
        item.setProduct(favorite);
        return item;
    }

    @Test
    void findMine_returnsOnlyActiveProducts() {
        Product inactive = new Product();
        inactive.setId(7L);
        inactive.setActive(false);

        asCustomer();
        when(wishlistItemRepository.findByUserIdOrderByCreatedAtDesc(1L))
                .thenReturn(List.of(itemFor(product), itemFor(inactive)));
        when(productService.toResponses(List.of(product)))
                .thenReturn(List.of(ProductResponse.from(product, "Boutique")));

        List<ProductResponse> result = wishlistService.findMine(EMAIL);

        assertEquals(1, result.size());
        assertEquals(6L, result.get(0).id());
    }

    @Test
    void add_savesTheFavorite_whenNotAlreadyThere() {
        asCustomer();
        when(productRepository.findByIdAndActiveTrue(6L)).thenReturn(Optional.of(product));
        when(wishlistItemRepository.existsByUserIdAndProductId(1L, 6L)).thenReturn(false);
        when(productService.toResponses(List.of(product)))
                .thenReturn(List.of(ProductResponse.from(product, "Boutique")));

        ProductResponse result = wishlistService.add(EMAIL, 6L);

        assertEquals(6L, result.id());
        verify(wishlistItemRepository).save(any(WishlistItem.class));
    }

    @Test
    void add_doesNothingTwice_whenAlreadyFavorite() {
        asCustomer();
        when(productRepository.findByIdAndActiveTrue(6L)).thenReturn(Optional.of(product));
        when(wishlistItemRepository.existsByUserIdAndProductId(1L, 6L)).thenReturn(true);
        when(productService.toResponses(List.of(product)))
                .thenReturn(List.of(ProductResponse.from(product, "Boutique")));

        wishlistService.add(EMAIL, 6L);

        verify(wishlistItemRepository, never()).save(any(WishlistItem.class));
    }

    @Test
    void add_throwsNotFound_whenProductIsMissingOrInactive() {
        asCustomer();
        when(productRepository.findByIdAndActiveTrue(99L)).thenReturn(Optional.empty());

        assertThrows(ProductNotFoundException.class, () -> wishlistService.add(EMAIL, 99L));
        verify(wishlistItemRepository, never()).save(any(WishlistItem.class));
    }

    @Test
    void add_throwsBadRequest_whenUserIsNotACustomer() {
        User seller = new User();
        seller.setId(2L);
        seller.setEmail("seller@example.com");
        seller.setRole(Role.SELLER);
        when(userRepository.findByEmail("seller@example.com")).thenReturn(Optional.of(seller));

        assertThrows(BadRequestException.class, () -> wishlistService.add("seller@example.com", 6L));
        verifyNoInteractions(wishlistItemRepository);
    }

    @Test
    void remove_deletesTheFavorite() {
        asCustomer();

        wishlistService.remove(EMAIL, 6L);

        verify(wishlistItemRepository).deleteByUserIdAndProductId(1L, 6L);
    }
}
