package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.OrderStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    // Meilleures ventes : quantité et chiffre d'affaires par nom de produit,
    // uniquement pour les commandes réellement payées.
    @Query("""
            select i.productName, sum(i.quantity), sum(i.quantity * i.unitPrice)
            from OrderItem i
            where i.order.status in :statuses
            group by i.productName
            order by sum(i.quantity) desc
            """)
    List<Object[]> findBestProducts(
            @Param("statuses") Collection<OrderStatus> statuses,
            Pageable pageable
    );
}
