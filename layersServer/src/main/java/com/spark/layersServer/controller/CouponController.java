package com.spark.layersServer.controller;

import com.spark.layersServer.dto.ApplyCouponRequest;
import com.spark.layersServer.dto.CouponRequest;
import com.spark.layersServer.model.Coupon;
import com.spark.layersServer.service.CouponService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {
    
    @Autowired
    private CouponService couponService;
    
    @GetMapping
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        List<Coupon> coupons = couponService.getAllCoupons();
        return ResponseEntity.ok(coupons);
    }
    
    @GetMapping("/{couponId}")
    public ResponseEntity<Coupon> getCouponById(@PathVariable Integer couponId) {
        Optional<Coupon> coupon = couponService.getCouponById(couponId);
        return coupon.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/apply")
    public ResponseEntity<?> applyCoupon(@Valid @RequestBody ApplyCouponRequest request,
                                        @RequestParam BigDecimal cartTotal) {
        try {
            BigDecimal discount = couponService.calculateDiscount(request.getCode(), cartTotal);
            return ResponseEntity.ok(discount);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> createCoupon(@Valid @RequestBody CouponRequest request) {
        try {
            Coupon coupon = couponService.createCoupon(request);
            return ResponseEntity.ok(coupon);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @PutMapping("/{couponId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> updateCoupon(@PathVariable Integer couponId,
                                         @Valid @RequestBody CouponRequest request) {
        try {
            Coupon coupon = couponService.updateCoupon(couponId, request);
            return ResponseEntity.ok(coupon);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{couponId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteCoupon(@PathVariable Integer couponId) {
        try {
            couponService.deleteCoupon(couponId);
            return ResponseEntity.ok("Coupon deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}

