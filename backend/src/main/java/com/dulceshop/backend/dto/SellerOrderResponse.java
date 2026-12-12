package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Commande vue par un vendeur : seuls ses propres articles sont exposés.
 */
public record SellerOrderResponse(
        Long id,
        String customerName,
        String customerEmail,
        String status,
        BigDecimal totalAmount,
        LocalDateTime createdAt,
        List<SellerOrderItemResponse> items
) {

    public static SellerOrderResponse from(CustomerOrder order, String sellerEmail) {
        List<OrderItem> ownItems = order.getItems().stream()
                .filter(item -> item.getProduct() != null
                        && item.getProduct().getSeller() != null
                        && sellerEmail.equalsIgnoreCase(
                                item.getProduct().getSeller().getEmail()))
                .toList();

        BigDecimal total = ownItems.stream()
                .map(item -> item.getUnitPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new SellerOrderResponse(
                order.getId(),
                customerName(order),
                customerEmail(order),
                order.getStatus().name(),
                total,
                order.getCreatedAt(),
                ownItems.stream().map(SellerOrderItemResponse::from).toList()
        );
    }

    private static String customerName(CustomerOrder order) {
        if (order.getUser() != null) {
            String first = order.getUser().getFirstName();
            String last = order.getUser().getLastName();
            String name = ((first == null ? "" : first) + " " + (last == null ? "" : last)).trim();
            if (!name.isEmpty()) {
                return name;
            }
        }

        return order.getContactName() != null ? order.getContactName() : "Client";
    }

    private static String customerEmail(CustomerOrder order) {
        if (order.getUser() != null) {
            return order.getUser().getEmail();
        }

        return order.getContactEmail();
    }
}
