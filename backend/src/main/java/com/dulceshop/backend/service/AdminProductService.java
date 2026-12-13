package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.SellerProfile;
import com.dulceshop.backend.exception.ProductNotFoundException;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.SellerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminProductService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ProductRepository productRepository;
    private final SellerProfileRepository sellerProfileRepository;

    // Liste complète : produits actifs et inactifs, avec leur vendeur.
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> findAll(int page, int size) {
        PageRequest pageRequest = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE)
        );

        var products = productRepository.findAllByOrderByCreatedAtDesc(pageRequest);
        Map<Long, String> shopNames = shopNames(products.getContent());

        return PageResponse.from(products.map(product -> toResponse(product, shopNames)));
    }

    // Désactive ou réactive un produit sans le supprimer.
    @Transactional
    public ProductResponse setActive(Long id, boolean active) {
        Product product = productRepository.findDetailedById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));

        product.setActive(active);

        return toResponse(product, shopNames(java.util.List.of(product)));
    }

    private Map<Long, String> shopNames(Collection<Product> products) {
        Set<Long> sellerIds = products.stream()
                .map(product -> product.getSeller().getId())
                .collect(Collectors.toSet());

        if (sellerIds.isEmpty()) {
            return Map.of();
        }

        return sellerProfileRepository.findByUserIdIn(sellerIds)
                .stream()
                .collect(Collectors.toMap(
                        profile -> profile.getUser().getId(),
                        SellerProfile::getShopName
                ));
    }

    private ProductResponse toResponse(Product product, Map<Long, String> shopNames) {
        String sellerName = shopNames.getOrDefault(
                product.getSeller().getId(),
                product.getSeller().getFirstName()
        );

        return ProductResponse.from(product, sellerName);
    }
}
