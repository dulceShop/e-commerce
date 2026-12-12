package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.CouponResponse;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    // Vérifier un code (le client voit la remise avant de commander).
    @Transactional(readOnly = true)
    public CouponResponse validate(String code) {
        return CouponResponse.from(findUsable(code));
    }

    // Code existant, actif et non expiré, sinon erreur 400.
    @Transactional(readOnly = true)
    public Coupon findUsable(String code) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired coupon"));

        boolean expired = coupon.getExpiresAt() != null
                && coupon.getExpiresAt().isBefore(LocalDateTime.now());

        if (!coupon.isActive() || expired) {
            throw new BadRequestException("Invalid or expired coupon");
        }

        return coupon;
    }

    // Remise = montant x pourcentage / 100, arrondie à 2 décimales.
    public BigDecimal discountFor(Coupon coupon, BigDecimal amount) {
        return amount
                .multiply(BigDecimal.valueOf(coupon.getDiscountPercent()))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }
}
