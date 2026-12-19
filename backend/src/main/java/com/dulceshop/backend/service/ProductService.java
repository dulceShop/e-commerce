
package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.SellerProfile;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.ProductNotFoundException;
import com.dulceshop.backend.repository.OrderItemRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.SellerProfileRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private static final Set<String> SORTABLE_FIELDS =
            Set.of("name", "price", "createdAt");

    private static final int MAX_PAGE_SIZE = 50;

    private final SellerProfileRepository sellerProfileRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;

    // Rechercher les produits avec pagination et filtres
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> search(
            String q,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sort) {

        // VÃ©rifier les prix
        if (minPrice != null && maxPrice != null
                && minPrice.compareTo(maxPrice) > 0) {
            throw new BadRequestException(
                    "minPrice must not be greater than maxPrice");
        }

        // VÃ©rifier la pagination
        if (page < 0 || size < 1) {
            throw new BadRequestException(
                    "page must be >= 0 and size must be >= 1");
        }

        // PrÃ©parer le texte de recherche
        String query = (q == null || q.isBlank())
                ? null
                : q.trim();

        // Configurer la pagination et le tri
        Pageable pageable = PageRequest.of(
                page,
                Math.min(size, MAX_PAGE_SIZE),
                parseSort(sort)
        );

        // Rechercher les produits
        var result = productRepository.search(
                categoryId,
                minPrice,
                maxPrice,
                query,
                pageable
        );

        // RÃ©cupÃ©rer les noms des boutiques
        Map<Long, String> shopNames =
                shopNames(result.getContent());

        // Convertir les produits en DTO
        return PageResponse.from(
                result.map(product ->
                        toResponse(product, shopNames))
        );
    }

    // RÃ©cupÃ©rer un produit par son identifiant
    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {

        Product product = productRepository
                .findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new ProductNotFoundException(id));

        Map<Long, String> shopNames =
                shopNames(List.of(product));

        return toResponse(product, shopNames);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> recommend(Long productId, int limit) {
        if (limit < 1) {
            throw new BadRequestException("limit must be >= 1");
        }
        int safeLimit = Math.min(limit, MAX_PAGE_SIZE);

        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ProductNotFoundException(productId));

        List<OrderStatus> paidStatuses = List.of(
                OrderStatus.PAID, OrderStatus.PREPARING, OrderStatus.SHIPPED, OrderStatus.DELIVERED);

        LinkedHashSet<Long> ids = new LinkedHashSet<>(
                orderItemRepository.findFrequentlyBoughtTogetherProductIds(
                        productId, paidStatuses, PageRequest.of(0, safeLimit)));

        if (ids.size() < safeLimit && product.getCategory() != null) {
            List<Product> sameCategory = productRepository.findActiveByCategoryIdExcludingProductId(
                    product.getCategory().getId(), productId, PageRequest.of(0, safeLimit));
            for (Product p : sameCategory) {
                ids.add(p.getId());
                if (ids.size() >= safeLimit) {
                    break;
                }
            }
        }

        if (ids.isEmpty()) {
            return List.of();
        }

        List<Long> orderedIds = ids.stream().limit(safeLimit).toList();
        Map<Long, Product> byId = productRepository.findActiveByIdIn(orderedIds).stream()
                .collect(Collectors.toMap(Product::getId, p -> p));

        List<Product> ordered = orderedIds.stream()
                .map(byId::get)
                .filter(p -> p != null)
                .toList();

        Map<Long, String> shopNames = shopNames(ordered);
        return ordered.stream().map(p -> toResponse(p, shopNames)).toList();
    }
    // Convertir des produits en DTO, avec le nom de leur boutique (utilisÃ© par les favoris)
    @Transactional(readOnly = true)
    public List<ProductResponse> toResponses(Collection<Product> products) {
        Map<Long, String> shopNames = shopNames(products);

        return products.stream()
                .map(product -> toResponse(product, shopNames))
                .toList();
    }

    // RÃ©cupÃ©rer les noms des boutiques des vendeurs
    private Map<Long, String> shopNames(
            Collection<Product> products) {

        // RÃ©cupÃ©rer les identifiants des vendeurs
        Set<Long> sellerIds = products.stream()
                .map(product -> product.getSeller().getId())
                .collect(Collectors.toSet());

        if (sellerIds.isEmpty()) {
            return Map.of();
        }

        // Associer chaque vendeur au nom de sa boutique
        return sellerProfileRepository
                .findByUserIdIn(sellerIds)
                .stream()
                .collect(Collectors.toMap(
                        profile -> profile.getUser().getId(),
                        SellerProfile::getShopName
                ));
    }

    // Transformer une entitÃ© Product en ProductResponse
    private ProductResponse toResponse(
            Product product,
            Map<Long, String> shopNames) {

        // Utiliser le nom de la boutique s'il existe
        String name = shopNames.getOrDefault(
                product.getSeller().getId(),
                product.getSeller().getFirstName()
        );

        return ProductResponse.from(product, name);
    }

    // GÃ©rer le tri des produits
    private Sort parseSort(String sort) {

        // Tri par dÃ©faut : produits les plus rÃ©cents
        if (sort == null || sort.isBlank()) {
            return Sort.by(
                    Sort.Direction.DESC,
                    "createdAt"
            );
        }

        String[] parts = sort.split(",");
        String field = parts[0].trim();

        // VÃ©rifier le champ de tri
        if (!SORTABLE_FIELDS.contains(field)) {
            throw new BadRequestException(
                    "Cannot sort by '" + field
                            + "'. Allowed: " + SORTABLE_FIELDS);
        }

        Sort.Direction direction = Sort.Direction.ASC;

        // VÃ©rifier la direction du tri
        if (parts.length > 1) {
            direction = switch (
                    parts[1].trim().toLowerCase()) {

                case "asc" -> Sort.Direction.ASC;
                case "desc" -> Sort.Direction.DESC;

                default -> throw new BadRequestException(
                        "Sort direction must be asc or desc");
            };
        }

        return Sort.by(direction, field);
    }
}
