package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.CartItemRequest;
import com.dulceshop.backend.dto.CartResponse;
import com.dulceshop.backend.entity.Cart;
import com.dulceshop.backend.entity.CartItem;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.CartItemNotFoundException;
import com.dulceshop.backend.exception.ProductNotFoundException;
import com.dulceshop.backend.repository.CartRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional
    public CartResponse getCart(String email) {
        return CartResponse.from(findOrCreateCart(findCustomer(email)));
    }

    @Transactional
    public CartResponse addItem(String email, CartItemRequest request) {
        Cart cart = findOrCreateCart(findCustomer(email));
        Product product = productRepository.findByIdAndActiveTrue(request.productId())
                .orElseThrow(() -> new ProductNotFoundException(request.productId()));

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);

        int newQuantity = request.quantity() + (item == null ? 0 : item.getQuantity());
        checkStock(product, newQuantity);

        if (item == null) {
            item = new CartItem();
            item.setProduct(product);
            cart.addItem(item);
        }
        item.setQuantity(newQuantity);

        return CartResponse.from(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse updateQuantity(String email, Long itemId, int quantity) {
        Cart cart = findOrCreateCart(findCustomer(email));
        CartItem item = findItem(cart, itemId);

        checkStock(item.getProduct(), quantity);
        item.setQuantity(quantity);

        return CartResponse.from(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeItem(String email, Long itemId) {
        Cart cart = findOrCreateCart(findCustomer(email));
        cart.removeItem(findItem(cart, itemId));

        return CartResponse.from(cartRepository.save(cart));
    }

    @Transactional
    public void clear(String email) {
        Cart cart = findOrCreateCart(findCustomer(email));
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    private User findCustomer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email));

        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Only customers have a cart");
        }

        return user;
    }

    private Cart findOrCreateCart(User user) {
        return cartRepository.findByUserId(user.getId()).orElseGet(() -> {
            Cart cart = new Cart();
            cart.setUser(user);
            return cartRepository.save(cart);
        });
    }

    private CartItem findItem(Cart cart, Long itemId) {
        return cart.getItems().stream()
                .filter(i -> i.getId() != null && i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new CartItemNotFoundException(itemId));
    }

    private void checkStock(Product product, int quantity) {
        if (quantity > product.getStockQuantity()) {
            throw new BadRequestException(
                    "Not enough stock for product " + product.getId()
                            + " (available: " + product.getStockQuantity() + ")");
        }
    }
}
