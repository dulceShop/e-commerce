package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface CouponRepository extends JpaRepository<Coupon, Long> {

    Optional<Coupon> findByCodeIgnoreCase(String code);

    // Liste administrateur : les codes les plus récents d'abord.
    List<Coupon> findAllByOrderByCreatedAtDesc();
}
