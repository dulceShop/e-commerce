package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.ProductImage;
import com.dulceshop.backend.entity.SellerProfile;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.ProductNotFoundException;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.SellerProfileRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private SellerProfileRepository sellerProfileRepository;

    @InjectMocks
    private AdminProductService adminProductService;

    @Test
    void findAll_returnsInactiveProductsWithShopName() {
        when(productRepository.findAllByOrderByCreatedAtDesc(any(PageRequest.class)))
                .thenReturn(new PageImpl<>(
                        List.of(product(false)),
                        PageRequest.of(0, 50),
                        1
                ));
        when(sellerProfileRepository.findByUserIdIn(Set.of(9L)))
                .thenReturn(List.of(shop()));

        var result = adminProductService.findAll(0, 50);

        assertEquals(1, result.content().size());
        ProductResponse product = result.content().get(0);
        assertEquals("Sac Alma", product.name());
        assertFalse(product.active());
        assertEquals("Atelier Sara", product.sellerName());
        assertEquals("/uploads/sac.jpg", product.mainImageUrl());
    }

    @Test
    void setActive_deactivatesProduct() {
        Product product = product(true);
        when(productRepository.findDetailedById(7L))
                .thenReturn(Optional.of(product));
        when(sellerProfileRepository.findByUserIdIn(Set.of(9L)))
                .thenReturn(List.of(shop()));

        ProductResponse response = adminProductService.setActive(7L, false);

        assertFalse(product.isActive());
        assertFalse(response.active());
    }

    @Test
    void setActive_throwsNotFound_whenProductDoesNotExist() {
        when(productRepository.findDetailedById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ProductNotFoundException.class,
                () -> adminProductService.setActive(99L, true)
        );
    }

    private Product product(boolean active) {
        User seller = new User();
        seller.setId(9L);
        seller.setFirstName("Sara");

        Product product = new Product();
        product.setId(7L);
        product.setName("Sac Alma");
        product.setPrice(new BigDecimal("300.00"));
        product.setStockQuantity(4);
        product.setActive(active);
        product.setSeller(seller);

        ProductImage image = new ProductImage();
        image.setUrl("/uploads/sac.jpg");
        image.setMain(true);
        product.addImage(image);

        return product;
    }

    private SellerProfile shop() {
        User seller = new User();
        seller.setId(9L);

        SellerProfile profile = new SellerProfile();
        profile.setUser(seller);
        profile.setShopName("Atelier Sara");

        return profile;
    }
}
