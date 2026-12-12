package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.ProductRequest;
import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.entity.Category;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.CategoryNotFoundException;
import com.dulceshop.backend.exception.ProductNotFoundException;
import com.dulceshop.backend.repository.CategoryRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SellerProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final StockAlertService stockAlertService;

    @Transactional
    public ProductResponse create(String sellerEmail, ProductRequest request) {
        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + sellerEmail
                ));

        Product product = new Product();

        product.setSeller(seller);
        product.setCategory(findCategory(request.categoryId())); // Correction importante
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());

        if (request.lowStockThreshold() != null) {
            product.setLowStockThreshold(request.lowStockThreshold());
        }

        if (request.active() != null) {
            product.setActive(request.active());
        }

        applyAttributes(product, request);

        Product saved = productRepository.save(product);
        stockAlertService.checkStock(saved);

        return ProductResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> findMine(String sellerEmail, int page, int size) {
        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + sellerEmail
                ));

        var pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return PageResponse.from(
                productRepository.findBySellerId(seller.getId(), pageable)
                        .map(ProductResponse::from)
        );
    }

    @Transactional
    public ProductResponse update(String email, boolean admin, Long id, ProductRequest request) {
        Product product = findOwned(email, admin, id);

        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());
        product.setCategory(findCategory(request.categoryId()));

        if (request.lowStockThreshold() != null) {
            product.setLowStockThreshold(request.lowStockThreshold());
        }

        if (request.active() != null) {
            product.setActive(request.active());
        }

        applyAttributes(product, request);

        stockAlertService.checkStock(product);

        return ProductResponse.from(product);
    }

    @Transactional
    public ProductResponse updateStock(
            String email,
            boolean admin,
            Long id,
            int stockQuantity
    ) {
        Product product = findOwned(email, admin, id);
        product.setStockQuantity(stockQuantity);

        stockAlertService.checkStock(product);

        return ProductResponse.from(product);
    }

    @Transactional
    public void deactivate(String email, boolean admin, Long id) {
        findOwned(email, admin, id).setActive(false);
    }

    public Product findOwned(String email, boolean admin, Long id) {
        if (admin) {
            return productRepository.findById(id)
                    .orElseThrow(() -> new ProductNotFoundException(id));
        }

        User seller = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email
                ));

        return productRepository.findByIdAndSellerId(id, seller.getId())
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    private void applyAttributes(Product product, ProductRequest request) {
        if (request.material() != null) {
            String material = request.material().trim();
            product.setMaterial(material.isEmpty() ? null : material);
        }

        if (request.colors() != null) {
            product.setColors(joinCsv(request.colors()));
        }

        if (request.sizes() != null) {
            product.setSizes(joinCsv(request.sizes()));
        }
    }

    private String joinCsv(List<String> values) {
        String joined = values.stream()
                .filter(value -> value != null && !value.isBlank())
                .map(String::trim)
                .distinct()
                .collect(java.util.stream.Collectors.joining(","));

        return joined.isEmpty() ? null : joined;
    }

    private Category findCategory(Long categoryId) {
        if (categoryId == null) {
            return null;
        }

        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new CategoryNotFoundException(categoryId));
    }
}