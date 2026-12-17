package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.SellerOrderResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SellerOrderServiceTest {

    private static final String SELLER_EMAIL = "seller@example.com";

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private SellerOrderService sellerOrderService;

    @Test
    void updateStatus_advancesPaidOrderToPreparing() {
        CustomerOrder order = orderOfSeller(SELLER_EMAIL, OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        SellerOrderResponse response = sellerOrderService.updateStatus(
                SELLER_EMAIL, 7L, "PREPARING");

        assertEquals("PREPARING", response.status());
        assertEquals(OrderStatus.PREPARING, order.getStatus());
        assertEquals(1, response.items().size());
    }

    @Test
    void updateStatus_rejectsSkippingSteps() {
        CustomerOrder order = orderOfSeller(SELLER_EMAIL, OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(
                BadRequestException.class,
                () -> sellerOrderService.updateStatus(SELLER_EMAIL, 7L, "SHIPPED")
        );

        assertEquals(OrderStatus.PAID, order.getStatus());
    }

    @Test
    void updateStatus_rejectsUnpaidOrder() {
        CustomerOrder order = orderOfSeller(SELLER_EMAIL, OrderStatus.PENDING_PAYMENT);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(
                BadRequestException.class,
                () -> sellerOrderService.updateStatus(SELLER_EMAIL, 7L, "PREPARING")
        );
    }

    @Test
    void updateStatus_rejectsUnknownStatus() {
        CustomerOrder order = orderOfSeller(SELLER_EMAIL, OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(
                BadRequestException.class,
                () -> sellerOrderService.updateStatus(SELLER_EMAIL, 7L, "TELEPORTED")
        );
    }

    @Test
    void updateStatus_hidesOrderFromAnotherSeller() {
        CustomerOrder order = orderOfSeller("other@example.com", OrderStatus.PAID);
        when(orderRepository.findById(7L)).thenReturn(Optional.of(order));

        assertThrows(
                OrderNotFoundException.class,
                () -> sellerOrderService.updateStatus(SELLER_EMAIL, 7L, "PREPARING")
        );

        assertEquals(OrderStatus.PAID, order.getStatus());
    }

    @Test
    void updateStatus_throwsNotFound_whenOrderDoesNotExist() {
        when(orderRepository.findById(7L)).thenReturn(Optional.empty());

        assertThrows(
                OrderNotFoundException.class,
                () -> sellerOrderService.updateStatus(SELLER_EMAIL, 7L, "PREPARING")
        );
    }

    private CustomerOrder orderOfSeller(String sellerEmail, OrderStatus status) {
        User seller = new User();
        seller.setEmail(sellerEmail);

        Product product = new Product();
        product.setName("Robe");
        product.setSeller(seller);

        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setProductName("Robe");
        item.setUnitPrice(new BigDecimal("120.00"));
        item.setQuantity(1);

        CustomerOrder order = new CustomerOrder();
        order.setId(7L);
        order.setStatus(status);
        order.setContactName("Sara Alaoui");
        order.setContactEmail("sara@example.com");
        order.setShippingAddress("1 rue X, Oujda");
        order.setTotalAmount(new BigDecimal("120.00"));
        order.addItem(item);

        return order;
    }
}
