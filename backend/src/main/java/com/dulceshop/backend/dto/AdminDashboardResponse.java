package com.dulceshop.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record AdminDashboardResponse(
        BigDecimal revenue,
        long ordersCount,
        long customersCount,
        long sellersCount,
        List<BestProduct> bestProducts,
        List<AdminOrderResponse> recentOrders
) {
    public record BestProduct(
            String name,
            long sold,
            BigDecimal revenue
    ) {
    }
}
