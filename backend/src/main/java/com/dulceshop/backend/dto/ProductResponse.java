package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.ProductImage;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

public record ProductResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        int stockQuantity,
        boolean inStock,
        boolean active,
        int lowStockThreshold,
        Long categoryId,
        String categoryName,
        String sellerName,
        String mainImageUrl,
        String material,
        List<String> colors,
        List<String> sizes,
        LocalDateTime createdAt
) {
    public static ProductResponse from(Product product) {
        return from(product, product.getSeller().getFirstName());
    }

    public static ProductResponse from(Product product, String sellerName) {
        var category = product.getCategory();
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStockQuantity(),
                product.getStockQuantity() > 0,
                product.isActive(),
                product.getLowStockThreshold(),
                category != null ? category.getId() : null,
                category != null ? category.getName() : null,
                sellerName,
                mainImageUrl(product),
                product.getMaterial(),
                splitCsv(product.getColors()),
                splitCsv(product.getSizes()),
                product.getCreatedAt()
        );
    }

    private static String mainImageUrl(Product product) {
        return product.getImages().stream()
                .filter(ProductImage::isMain)
                .findFirst()
                .or(() -> product.getImages().stream().findFirst())
                .map(ProductImage::getUrl)
                .orElse(null);
    }

    private static List<String> splitCsv(String value) {
        if (value == null || value.isBlank()) {
            return List.of();
        }

        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(item -> !item.isEmpty())
                .toList();
    }
}
