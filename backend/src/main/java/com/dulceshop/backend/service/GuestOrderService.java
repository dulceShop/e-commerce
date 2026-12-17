package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.GuestOrderItemRequest;
import com.dulceshop.backend.dto.GuestOrderRequest;
import com.dulceshop.backend.dto.GuestOrderResponse;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Commandes passées par un visiteur sans compte.
 * Le panier local du front est envoyé à la création de la commande.
 */
@Service
@RequiredArgsConstructor
public class GuestOrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CouponService couponService;
    private final StockAlertService stockAlertService;
    private final EmailService emailService;

    @Transactional
    public GuestOrderResponse create(GuestOrderRequest request) {
        // Fusionne les lignes du panier qui visent le même produit.
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (GuestOrderItemRequest item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        if (quantities.isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        // Produits verrouillés : deux visiteurs ne peuvent pas acheter
        // le dernier article en même temps.
        Map<Long, Product> products = productRepository
                .findAllByIdForUpdate(quantities.keySet())
                .stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = products.get(entry.getKey());
            if (product == null || !product.isActive()) {
                throw new BadRequestException(
                        "Product no longer available: " + entry.getKey());
            }
            if (entry.getValue() > product.getStockQuantity()) {
                throw new BadRequestException(
                        "Not enough stock for product " + product.getId()
                                + " (available: " + product.getStockQuantity() + ")");
            }
        }

        String couponCode = request.couponCode() == null ? "" : request.couponCode().trim();
        Coupon coupon = couponCode.isEmpty() ? null : couponService.findUsable(couponCode);

        CustomerOrder order = new CustomerOrder();
        order.setGuestToken(UUID.randomUUID().toString().replace("-", ""));
        order.setContactName(request.contactName().trim());
        order.setContactEmail(request.contactEmail().trim().toLowerCase());
        order.setShippingAddress(request.shippingAddress().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = products.get(entry.getKey());

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(entry.getValue());
            order.addItem(orderItem);

            product.setStockQuantity(product.getStockQuantity() - entry.getValue());
            total = total.add(product.getPrice()
                    .multiply(BigDecimal.valueOf(entry.getValue())));
        }

        BigDecimal discount = BigDecimal.ZERO;
        if (coupon != null) {
            discount = couponService.discountFor(coupon, total);
            order.setCouponCode(coupon.getCode());
        }
        order.setDiscountAmount(discount);
        order.setTotalAmount(total.subtract(discount));

        CustomerOrder saved = orderRepository.save(order);

        products.values().forEach(stockAlertService::checkStock);

        emailService.sendOrderConfirmation(
                saved.getContactEmail(),
                saved.getContactName(),
                saved.getId(),
                saved.getTotalAmount().toPlainString(),
                saved.getShippingAddress());

        return GuestOrderResponse.from(saved, saved.getGuestToken());
    }

    @Transactional(readOnly = true)
    public GuestOrderResponse find(Long orderId, String guestToken) {
        CustomerOrder order = orderRepository.findByIdAndGuestToken(orderId, guestToken)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        return GuestOrderResponse.from(order, guestToken);
    }
}
