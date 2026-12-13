package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminCouponRequest;
import com.dulceshop.backend.dto.AdminCouponResponse;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.exception.CouponAlreadyExistsException;
import com.dulceshop.backend.exception.CouponNotFoundException;
import com.dulceshop.backend.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AdminCouponService {

    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public List<AdminCouponResponse> findAll() {
        return couponRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(AdminCouponResponse::from)
                .toList();
    }

    @Transactional
    public AdminCouponResponse create(AdminCouponRequest request) {
        String code = normalizeCode(request.code());

        if (couponRepository.findByCodeIgnoreCase(code).isPresent()) {
            throw new CouponAlreadyExistsException(code);
        }

        Coupon coupon = new Coupon();
        coupon.setCode(code);
        coupon.setDiscountPercent(request.discountPercent());
        coupon.setActive(request.active() == null || request.active());
        coupon.setExpiresAt(request.expiresAt());

        return AdminCouponResponse.from(couponRepository.save(coupon));
    }

    @Transactional
    public AdminCouponResponse update(Long id, AdminCouponRequest request) {
        Coupon coupon = findCoupon(id);
        String code = normalizeCode(request.code());

        couponRepository.findByCodeIgnoreCase(code)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new CouponAlreadyExistsException(code);
                });

        coupon.setCode(code);
        coupon.setDiscountPercent(request.discountPercent());
        coupon.setExpiresAt(request.expiresAt());

        if (request.active() != null) {
            coupon.setActive(request.active());
        }

        return AdminCouponResponse.from(coupon);
    }

    @Transactional
    public AdminCouponResponse setActive(Long id, boolean active) {
        Coupon coupon = findCoupon(id);
        coupon.setActive(active);

        return AdminCouponResponse.from(coupon);
    }

    private Coupon findCoupon(Long id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new CouponNotFoundException(id));
    }

    // Les codes sont affichés et saisis en majuscules : on normalise pour éviter
    // les doublons du type "dulce10" / "DULCE10".
    private String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }
}
