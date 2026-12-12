package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.CouponResponse;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.CouponRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CouponServiceTest {

    @Mock
    private CouponRepository couponRepository;

    @InjectMocks
    private CouponService couponService;

    private Coupon coupon;

    @BeforeEach
    void setUp() {
        coupon = new Coupon();
        coupon.setCode("DULCE10");
        coupon.setDiscountPercent(10);
        coupon.setActive(true);
    }

    @Test
    void validate_returnsTheCoupon_whenUsable() {
        when(couponRepository.findByCodeIgnoreCase("dulce10")).thenReturn(Optional.of(coupon));

        CouponResponse response = couponService.validate(" dulce10 ");

        assertEquals("DULCE10", response.code());
        assertEquals(10, response.discountPercent());
    }

    @Test
    void findUsable_throwsException_whenCodeIsUnknown() {
        when(couponRepository.findByCodeIgnoreCase("FAUX")).thenReturn(Optional.empty());

        assertThrows(BadRequestException.class, () -> couponService.findUsable("FAUX"));
    }

    @Test
    void findUsable_throwsException_whenCouponIsInactive() {
        coupon.setActive(false);
        when(couponRepository.findByCodeIgnoreCase("DULCE10")).thenReturn(Optional.of(coupon));

        assertThrows(BadRequestException.class, () -> couponService.findUsable("DULCE10"));
    }

    @Test
    void findUsable_throwsException_whenCouponIsExpired() {
        coupon.setExpiresAt(LocalDateTime.now().minusDays(1));
        when(couponRepository.findByCodeIgnoreCase("DULCE10")).thenReturn(Optional.of(coupon));

        assertThrows(BadRequestException.class, () -> couponService.findUsable("DULCE10"));
    }

    @Test
    void discountFor_roundsToTwoDecimals() {
        coupon.setDiscountPercent(15);

        assertEquals(new BigDecimal("6.75"), couponService.discountFor(coupon, new BigDecimal("45.00")));
        assertEquals(new BigDecimal("0.50"), couponService.discountFor(coupon, new BigDecimal("3.33")));
    }
}
