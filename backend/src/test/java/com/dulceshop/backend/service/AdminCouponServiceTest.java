package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AdminCouponRequest;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.exception.CouponAlreadyExistsException;
import com.dulceshop.backend.exception.CouponNotFoundException;
import com.dulceshop.backend.repository.CouponRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminCouponServiceTest {

    @Mock
    private CouponRepository couponRepository;

    @InjectMocks
    private AdminCouponService adminCouponService;

    @Test
    void findAll_returnsCoupons() {
        when(couponRepository.findAllByOrderByCreatedAtDesc())
                .thenReturn(List.of(coupon(1L, "DULCE10")));

        var result = adminCouponService.findAll();

        assertEquals(1, result.size());
        assertEquals("DULCE10", result.get(0).code());
    }

    @Test
    void create_normalizesCodeAndActivatesByDefault() {
        when(couponRepository.findByCodeIgnoreCase("SUMMER20"))
                .thenReturn(Optional.empty());
        when(couponRepository.save(any(Coupon.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = adminCouponService.create(new AdminCouponRequest(
                " summer20 ",
                20,
                LocalDateTime.of(2027, 1, 31, 23, 59),
                null
        ));

        ArgumentCaptor<Coupon> captor = ArgumentCaptor.forClass(Coupon.class);
        verify(couponRepository).save(captor.capture());

        assertEquals("SUMMER20", captor.getValue().getCode());
        assertEquals(20, captor.getValue().getDiscountPercent());
        assertTrue(captor.getValue().isActive());
        assertEquals("SUMMER20", response.code());
    }

    @Test
    void create_canCreateInactiveCoupon() {
        when(couponRepository.findByCodeIgnoreCase("WINTER"))
                .thenReturn(Optional.empty());
        when(couponRepository.save(any(Coupon.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = adminCouponService.create(new AdminCouponRequest(
                "WINTER", 15, null, false
        ));

        assertFalse(response.active());
    }

    @Test
    void create_throwsConflict_whenCodeAlreadyExistsIgnoringCase() {
        when(couponRepository.findByCodeIgnoreCase("DULCE10"))
                .thenReturn(Optional.of(coupon(1L, "DULCE10")));

        assertThrows(
                CouponAlreadyExistsException.class,
                () -> adminCouponService.create(
                        new AdminCouponRequest("dulce10", 10, null, null)
                )
        );

        verify(couponRepository, never()).save(any(Coupon.class));
    }

    @Test
    void update_changesPercentageAndExpiration() {
        Coupon coupon = coupon(1L, "DULCE10");
        LocalDateTime expiration = LocalDateTime.of(2027, 6, 30, 23, 59);

        when(couponRepository.findById(1L)).thenReturn(Optional.of(coupon));
        when(couponRepository.findByCodeIgnoreCase("DULCE15"))
                .thenReturn(Optional.empty());

        var response = adminCouponService.update(
                1L,
                new AdminCouponRequest(" DULCE15 ", 15, expiration, null)
        );

        assertEquals("DULCE15", coupon.getCode());
        assertEquals(15, coupon.getDiscountPercent());
        assertEquals(expiration, coupon.getExpiresAt());
        assertEquals(15, response.discountPercent());
    }

    @Test
    void update_throwsConflict_whenAnotherCouponUsesTheCode() {
        Coupon coupon = coupon(1L, "DULCE10");
        Coupon other = coupon(2L, "SUMMER20");

        when(couponRepository.findById(1L)).thenReturn(Optional.of(coupon));
        when(couponRepository.findByCodeIgnoreCase("SUMMER20"))
                .thenReturn(Optional.of(other));

        assertThrows(
                CouponAlreadyExistsException.class,
                () -> adminCouponService.update(
                        1L,
                        new AdminCouponRequest("SUMMER20", 20, null, null)
                )
        );
    }

    @Test
    void update_throwsNotFound_whenCouponDoesNotExist() {
        when(couponRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(
                CouponNotFoundException.class,
                () -> adminCouponService.update(
                        99L,
                        new AdminCouponRequest("DULCE10", 10, null, null)
                )
        );
    }

    @Test
    void setActive_deactivatesCoupon() {
        Coupon coupon = coupon(1L, "DULCE10");

        when(couponRepository.findById(1L)).thenReturn(Optional.of(coupon));

        var response = adminCouponService.setActive(1L, false);

        assertFalse(coupon.isActive());
        assertFalse(response.active());
    }

    private Coupon coupon(Long id, String code) {
        Coupon coupon = new Coupon();
        coupon.setId(id);
        coupon.setCode(code);
        coupon.setDiscountPercent(10);
        coupon.setActive(true);
        return coupon;
    }
}
