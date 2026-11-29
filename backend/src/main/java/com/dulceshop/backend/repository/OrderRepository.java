package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.CustomerOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    Page<CustomerOrder> findByUserEmail(String email, Pageable pageable);

    @EntityGraph(attributePaths = {"items"})
    Optional<CustomerOrder> findByIdAndUserEmail(Long id, String email);
}
