package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.SellerDashboardResponse;
import com.dulceshop.backend.dto.SellerReviewResponse;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.ReviewRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SellerDashboardService {

    private static final String[] DAY_LABELS = {
            "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"
    };

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public SellerDashboardResponse get(String sellerEmail) {
        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + sellerEmail));

        List<CustomerOrder> orders = orderRepository.findSellerOrders(sellerEmail).stream()
                .filter(order -> order.getStatus() != OrderStatus.CANCELLED)
                .toList();

        BigDecimal revenue = BigDecimal.ZERO;
        Map<LocalDate, BigDecimal> salesByDay = new LinkedHashMap<>();
        Map<Long, ProductStat> statsByProduct = new LinkedHashMap<>();

        for (CustomerOrder order : orders) {
            for (OrderItem item : ownItems(order, sellerEmail)) {
                BigDecimal subtotal = item.getUnitPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity()));

                revenue = revenue.add(subtotal);
                salesByDay.merge(order.getCreatedAt().toLocalDate(), subtotal, BigDecimal::add);

                statsByProduct.computeIfAbsent(item.getProduct().getId(),
                        id -> new ProductStat(item.getProductName()))
                        .add(item.getQuantity(), subtotal);
            }
        }

        long ordersCount = orders.size();
        BigDecimal averageBasket = ordersCount == 0
                ? BigDecimal.ZERO
                : revenue.divide(BigDecimal.valueOf(ordersCount), 2, RoundingMode.HALF_UP);

        long activeProducts = productRepository
                .findBySellerIdOrderByCreatedAtDesc(seller.getId()).stream()
                .filter(Product::isActive)
                .count();

        List<SellerDashboardResponse.BestSeller> bestSellers = statsByProduct.values().stream()
                .sorted(Comparator.comparingInt(ProductStat::sold).reversed())
                .limit(5)
                .map(stat -> new SellerDashboardResponse.BestSeller(
                        stat.name, stat.sold, stat.revenue))
                .toList();

        List<SellerReviewResponse> reviews = reviewRepository
                .findByProductSellerEmail(sellerEmail, PageRequest.of(
                        0, 5, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(SellerReviewResponse::from)
                .getContent();

        return new SellerDashboardResponse(
                revenue.setScale(2, RoundingMode.HALF_UP),
                ordersCount,
                averageBasket,
                activeProducts,
                buildSales(salesByDay),
                bestSellers,
                reviews
        );
    }

    private List<OrderItem> ownItems(CustomerOrder order, String sellerEmail) {
        return order.getItems().stream()
                .filter(item -> item.getProduct() != null
                        && item.getProduct().getSeller() != null
                        && sellerEmail.equalsIgnoreCase(
                                item.getProduct().getSeller().getEmail()))
                .toList();
    }

    private List<SellerDashboardResponse.SalesPoint> buildSales(
            Map<LocalDate, BigDecimal> salesByDay
    ) {
        List<SellerDashboardResponse.SalesPoint> points = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (int offset = 6; offset >= 0; offset--) {
            LocalDate day = today.minusDays(offset);
            BigDecimal value = salesByDay.getOrDefault(day, BigDecimal.ZERO);
            points.add(new SellerDashboardResponse.SalesPoint(
                    DAY_LABELS[day.getDayOfWeek().getValue() - 1],
                    value.setScale(2, RoundingMode.HALF_UP)));
        }

        return points;
    }

    private static final class ProductStat {
        private final String name;
        private int sold;
        private BigDecimal revenue = BigDecimal.ZERO;

        private ProductStat(String name) {
            this.name = name;
        }

        private void add(int quantity, BigDecimal subtotal) {
            this.sold += quantity;
            this.revenue = this.revenue.add(subtotal);
        }

        private int sold() {
            return sold;
        }
    }
}
