package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.CustomerOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.Optional;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    Page<CustomerOrder> findByUserEmail(String email, Pageable pageable);

    @EntityGraph(attributePaths = {"items"})
    Optional<CustomerOrder> findByIdAndUserEmail(Long id, String email);

    // Verrouille la commande le temps du paiement : impossible de la payer deux fois.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<CustomerOrder> findWithLockByIdAndUserEmail(Long id, String email);
}
