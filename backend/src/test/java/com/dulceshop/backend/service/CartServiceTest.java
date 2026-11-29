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
import com.dulceshop.backend.repository.CartRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    private static final String EMAIL = "client@example.com";

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CartService cartService;

    private User customer;
    private Cart cart;
    private Product product;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setEmail(EMAIL);
        customer.setRole(Role.CUSTOMER);

        cart = new Cart();
        cart.setUser(customer);

        product = new Product();
        product.setId(6L);
        product.setName("Robe d'été");
        product.setPrice(new BigDecimal("20.00"));
        product.setStockQuantity(5);
        product.setActive(true);
    }

    private void customerWithCart() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
    }

    private CartItem existingItem(long id, int quantity) {
        CartItem item = new CartItem();
        item.setId(id);
        item.setProduct(product);
        item.setQuantity(quantity);
        cart.addItem(item);
        return item;
    }

    @Test
    void getCart_createsEmptyCart_whenCustomerHasNone() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.empty());
        when(cartRepository.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));

        CartResponse response = cartService.getCart(EMAIL);

        assertTrue(response.items().isEmpty());
        assertEquals(0, response.totalItems());
        assertEquals(BigDecimal.ZERO, response.total());
    }

    @Test
    void getCart_throwsException_whenUserIsNotCustomer() {
        customer.setRole(Role.SELLER);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));

        assertThrows(BadRequestException.class, () -> cartService.getCart(EMAIL));

        verifyNoInteractions(cartRepository, productRepository);
    }

    @Test
    void addItem_addsNewLine_andComputesTotal() {
        customerWithCart();
        when(productRepository.findByIdAndActiveTrue(6L)).thenReturn(Optional.of(product));
        when(cartRepository.save(cart)).thenReturn(cart);

        CartResponse response = cartService.addItem(EMAIL, new CartItemRequest(6L, 2));

        assertEquals(1, response.items().size());
        assertEquals(2, response.totalItems());
        assertEquals(new BigDecimal("40.00"), response.total());
    }

    @Test
    void addItem_mergesQuantity_whenProductAlreadyInCart() {
        customerWithCart();
        existingItem(10L, 2);
        when(productRepository.findByIdAndActiveTrue(6L)).thenReturn(Optional.of(product));
        when(cartRepository.save(cart)).thenReturn(cart);

        CartResponse response = cartService.addItem(EMAIL, new CartItemRequest(6L, 1));

        assertEquals(1, response.items().size());
        assertEquals(3, response.items().get(0).quantity());
    }

    @Test
    void addItem_throwsException_whenStockIsInsufficient() {
        customerWithCart();
        existingItem(10L, 4);
        when(productRepository.findByIdAndActiveTrue(6L)).thenReturn(Optional.of(product));

        assertThrows(
                BadRequestException.class,
                () -> cartService.addItem(EMAIL, new CartItemRequest(6L, 2))
        );

        verify(cartRepository, never()).save(cart);
    }

    @Test
    void updateQuantity_changesQuantity() {
        customerWithCart();
        existingItem(10L, 1);
        when(cartRepository.save(cart)).thenReturn(cart);

        CartResponse response = cartService.updateQuantity(EMAIL, 10L, 4);

        assertEquals(4, response.items().get(0).quantity());
    }

    @Test
    void updateQuantity_throwsException_whenItemBelongsToAnotherCart() {
        customerWithCart();

        assertThrows(
                CartItemNotFoundException.class,
                () -> cartService.updateQuantity(EMAIL, 99L, 2)
        );
    }

    @Test
    void removeItem_removesLine() {
        customerWithCart();
        existingItem(10L, 1);
        when(cartRepository.save(cart)).thenReturn(cart);

        CartResponse response = cartService.removeItem(EMAIL, 10L);

        assertTrue(response.items().isEmpty());
    }

    @Test
    void clear_emptiesCart() {
        customerWithCart();
        existingItem(10L, 1);

        cartService.clear(EMAIL);

        assertTrue(cart.getItems().isEmpty());
        verify(cartRepository).save(cart);
    }
}
