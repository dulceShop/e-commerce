package com.dulceshop.backend.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * Données du tableau de bord vendeur, calculées à partir des vraies commandes.
 */
public record SellerDashboardResponse(
        BigDecimal revenue,
        long ordersCount,
        BigDecimal averageBasket,
        long activeProducts,
        List<SalesPoint> sales,
        List<BestSeller> bestSellers,
        List<SellerReviewResponse> recentReviews
) {

    public record SalesPoint(String day, BigDecimal sales) {
    }

    public record BestSeller(String name, int sold, BigDecimal revenue) {
    }
}
