package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminDashboardResponse;
import com.dulceshop.backend.dto.AdminOrderResponse;
import com.dulceshop.backend.entity.OrderStatus;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.repository.OrderItemRepository;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    // Statuts considérés comme payés : la commande a rapporté du chiffre d'affaires.
    private static final List<OrderStatus> REVENUE_STATUSES = List.of(
            OrderStatus.PAID,
            OrderStatus.PREPARING,
            OrderStatus.SHIPPED,
            OrderStatus.DELIVERED
    );

    private static final int TOP_PRODUCTS = 5;
    private static final int RECENT_ORDERS = 5;

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public AdminDashboardResponse get() {
        BigDecimal revenue = orderRepository.sumRevenueByStatusIn(REVENUE_STATUSES);

        List<AdminDashboardResponse.BestProduct> bestProducts =
                orderItemRepository.findBestProducts(
                                REVENUE_STATUSES,
                                PageRequest.of(0, TOP_PRODUCTS)
                        )
                        .stream()
                        .map(row -> new AdminDashboardResponse.BestProduct(
                                (String) row[0],
                                ((Number) row[1]).longValue(),
                                (BigDecimal) row[2]
                        ))
                        .toList();

        List<AdminOrderResponse> recentOrders = orderRepository
                .findAllByOrderByCreatedAtDesc(PageRequest.of(0, RECENT_ORDERS))
                .map(AdminOrderResponse::from)
                .getContent();

        return new AdminDashboardResponse(
                revenue == null ? BigDecimal.ZERO : revenue,
                orderRepository.count(),
                userRepository.countByRole(Role.CUSTOMER),
                userRepository.countByRole(Role.SELLER),
                bestProducts,
                recentOrders
        );
    }
}
