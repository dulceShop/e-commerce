package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.CreateOrderRequest;
import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.entity.Cart;
import com.dulceshop.backend.entity.CartItem;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.CartRepository;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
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
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    private static final String EMAIL = "client@example.com";
    private static final CreateOrderRequest REQUEST =
            new CreateOrderRequest("  12 rue des Fleurs, Oujda  ", null);

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private StockAlertService stockAlertService;

    @Mock
    private CouponService couponService;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private OrderService orderService;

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

    private void addToCart(int quantity) {
        CartItem item = new CartItem();
        item.setId(10L);
        item.setProduct(product);
        item.setQuantity(quantity);
        cart.addItem(item);
    }

    private void customerWithCart() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(cartRepository.findByUserId(1L)).thenReturn(Optional.of(cart));
    }

    @Test
    void create_createsOrder_decrementsStock_andClearsCart() {
        customerWithCart();
        addToCart(2);
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));
        when(orderRepository.save(any(CustomerOrder.class)))
                .thenAnswer(i -> i.getArgument(0));

        OrderResponse response = orderService.create(EMAIL, REQUEST);

        assertEquals(OrderStatus.PENDING_PAYMENT, response.status());
        assertEquals(new BigDecimal("40.00"), response.totalAmount());
        assertEquals("12 rue des Fleurs, Oujda", response.shippingAddress());
        assertEquals(1, response.items().size());
        assertEquals("Robe d'été", response.items().get(0).productName());
        assertEquals(3, product.getStockQuantity());
        assertTrue(cart.getItems().isEmpty());
        verify(stockAlertService).checkStock(product);
        verify(cartRepository).save(cart);
    }

    @Test
    void create_appliesCoupon_andReducesTheTotal() {
        customerWithCart();
        addToCart(2);
        Coupon coupon = new Coupon();
        coupon.setCode("DULCE10");
        coupon.setDiscountPercent(10);
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));
        when(couponService.findUsable("DULCE10")).thenReturn(coupon);
        when(couponService.discountFor(coupon, new BigDecimal("40.00")))
                .thenReturn(new BigDecimal("4.00"));
        when(orderRepository.save(any(CustomerOrder.class)))
                .thenAnswer(i -> i.getArgument(0));

        OrderResponse response = orderService.create(
                EMAIL, new CreateOrderRequest("12 rue des Fleurs, Oujda", " DULCE10 "));

        assertEquals(new BigDecimal("36.00"), response.totalAmount());
        assertEquals(new BigDecimal("4.00"), response.discountAmount());
        assertEquals("DULCE10", response.couponCode());
    }

    @Test
    void create_throwsException_andKeepsStock_whenCouponIsInvalid() {
        customerWithCart();
        addToCart(2);
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));
        when(couponService.findUsable("FAUX"))
                .thenThrow(new BadRequestException("Invalid or expired coupon"));

        assertThrows(BadRequestException.class, () -> orderService.create(
                EMAIL, new CreateOrderRequest("12 rue des Fleurs, Oujda", "FAUX")));

        assertEquals(5, product.getStockQuantity());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void create_throwsException_whenCartIsEmpty() {
        customerWithCart();

        assertThrows(BadRequestException.class,
                () -> orderService.create(EMAIL, REQUEST));

        verify(orderRepository, never()).save(any());
        verifyNoInteractions(productRepository, stockAlertService);
    }

    @Test
    void create_throwsException_andKeepsStock_whenStockIsInsufficient() {
        customerWithCart();
        addToCart(6);
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));

        assertThrows(BadRequestException.class,
                () -> orderService.create(EMAIL, REQUEST));

        assertEquals(5, product.getStockQuantity());
        assertEquals(1, cart.getItems().size());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void create_throwsException_whenProductIsNoLongerActive() {
        customerWithCart();
        addToCart(1);
        product.setActive(false);
        when(productRepository.findAllByIdForUpdate(List.of(6L)))
                .thenReturn(List.of(product));

        assertThrows(BadRequestException.class,
                () -> orderService.create(EMAIL, REQUEST));

        verify(orderRepository, never()).save(any());
    }

    @Test
    void create_throwsException_whenUserIsNotCustomer() {
        customer.setRole(Role.SELLER);
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));

        assertThrows(BadRequestException.class,
                () -> orderService.create(EMAIL, REQUEST));

        verifyNoInteractions(cartRepository, productRepository, orderRepository);
    }

    @Test
    void findMine_throwsException_whenOrderBelongsToAnotherCustomer() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(orderRepository.findByIdAndUserEmail(99L, EMAIL))
                .thenReturn(Optional.empty());

        assertThrows(OrderNotFoundException.class,
                () -> orderService.findMine(EMAIL, 99L));
    }
}
