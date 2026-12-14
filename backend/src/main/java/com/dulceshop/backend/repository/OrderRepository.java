package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    Page<CustomerOrder> findByUserEmail(String email, Pageable pageable);

    // Liste administrateur : toutes les commandes, les plus récentes d'abord.
    @EntityGraph(attributePaths = {"user"})
    Page<CustomerOrder> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @EntityGraph(attributePaths = {"user"})
    Page<CustomerOrder> findByStatusOrderByCreatedAtDesc(OrderStatus status, Pageable pageable);

    // Chiffre d'affaires : uniquement les commandes effectivement payées.
    @Query("""
            select coalesce(sum(o.totalAmount), 0)
            from CustomerOrder o
            where o.status in :statuses
            """)
    java.math.BigDecimal sumRevenueByStatusIn(
            @Param("statuses") java.util.Collection<OrderStatus> statuses
    );

    // Commandes contenant au moins un produit du vendeur connecté.
    @EntityGraph(attributePaths = {"items", "items.product", "items.product.seller", "user"})
    @Query("""
            select distinct o from CustomerOrder o
            join o.items i
            where i.product.seller.email = :email
            order by o.createdAt desc
            """)
    List<CustomerOrder> findSellerOrders(@Param("email") String email);

    @EntityGraph(attributePaths = {"items"})
    Optional<CustomerOrder> findByIdAndUserEmail(Long id, String email);

    @EntityGraph(attributePaths = {"items", "items.product"})
    Optional<CustomerOrder> findByIdAndGuestToken(Long id, String guestToken);

    // Verrouille la commande le temps du paiement : impossible de la payer deux fois.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<CustomerOrder> findWithLockByIdAndUserEmail(Long id, String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<CustomerOrder> findWithLockByIdAndGuestToken(Long id, String guestToken);
}
