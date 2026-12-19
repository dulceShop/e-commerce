package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @EntityGraph(attributePaths = {"category", "seller"})
    @Query(value = """
            select p from Product p
            where p.active = true
              and (:categoryId is null or p.category.id = :categoryId)
              and (:minPrice is null or p.price >= :minPrice)
              and (:maxPrice is null or p.price <= :maxPrice)
              and (:q is null or lower(p.name) like lower(concat('%', :q, '%')))
            """,
            countQuery = """
            select count(p) from Product p
            where p.active = true
              and (:categoryId is null or p.category.id = :categoryId)
              and (:minPrice is null or p.price >= :minPrice)
              and (:maxPrice is null or p.price <= :maxPrice)
              and (:q is null or lower(p.name) like lower(concat('%', :q, '%')))
            """)
    Page<Product> search(@Param("categoryId") Long categoryId,
                         @Param("minPrice") BigDecimal minPrice,
                         @Param("maxPrice") BigDecimal maxPrice,
                         @Param("q") String q,
                         Pageable pageable);

    @EntityGraph(attributePaths = {"category", "seller"})
    Optional<Product> findByIdAndActiveTrue(Long id);
        @EntityGraph(attributePaths = {"category", "seller"})
    Page<Product> findBySellerId(Long sellerId, Pageable pageable);
        @EntityGraph(attributePaths = {"category", "seller"})
    Optional<Product> findByIdAndSellerId(Long id, Long sellerId);

    @EntityGraph(attributePaths = {"category", "seller"})
    List<Product> findBySellerIdOrderByCreatedAtDesc(Long sellerId);

    // UtilisÃ© par l'administration avant de supprimer une catÃ©gorie.
    boolean existsByCategoryId(Long categoryId);

    // Liste administrateur : tous les produits, actifs ou non, les plus rÃ©cents d'abord.
    @EntityGraph(attributePaths = {"category", "seller"})
    Page<Product> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Fiche complÃ¨te (images incluses) utilisÃ©e par la modÃ©ration admin.
    @EntityGraph(attributePaths = {"category", "seller", "images"})
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findDetailedById(@Param("id") Long id);

    // Verrouille les lignes le temps de la transaction (achat simultanÃ© du dernier article).
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id in :ids order by p.id")
    List<Product> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);

    // Repli recommandations : produits actifs de la meme categorie.
    @EntityGraph(attributePaths = {"category", "seller"})
    @Query("""
            select p from Product p
            where p.active = true
              and p.category.id = :categoryId
              and p.id <> :productId
            order by p.createdAt desc
            """)
    List<Product> findActiveByCategoryIdExcludingProductId(
            @Param("categoryId") Long categoryId,
            @Param("productId") Long productId,
            Pageable pageable
    );

    @EntityGraph(attributePaths = {"category", "seller"})
    @Query("""
            select p from Product p
            where p.active = true and p.id in :ids
            """)
    List<Product> findActiveByIdIn(@Param("ids") Collection<Long> ids);
}
