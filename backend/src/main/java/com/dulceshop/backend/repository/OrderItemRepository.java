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

    // Meilleures ventes : quantitÃ© et chiffre d'affaires par nom de produit,
    // uniquement pour les commandes rÃ©ellement payÃ©es.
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

    // Produits souvent achetes avec un produit donne (meme commande).
    @Query("""
            select i2.product.id
            from OrderItem i1
            join i1.order o
            join o.items i2
            where i1.product.id = :productId
              and i2.product.id <> :productId
              and i2.product.active = true
              and o.status in :statuses
            group by i2.product.id
            order by sum(i2.quantity) desc
            """)
    List<Long> findFrequentlyBoughtTogetherProductIds(
            @Param("productId") Long productId,
            @Param("statuses") Collection<OrderStatus> statuses,
            Pageable pageable
    );
}
