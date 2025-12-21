package com.spark.layersServer.service;

import com.spark.layersServer.dto.ApplyCouponRequest;
import com.spark.layersServer.dto.CouponRequest;
import com.spark.layersServer.model.Coupon;
import com.spark.layersServer.model.OrderCoupon;
import com.spark.layersServer.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CouponService {
    
    @Autowired
    private CouponRepository couponRepository;
    
    @Transactional(readOnly = true)
    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }
    
    @Transactional(readOnly = true)
    public Optional<Coupon> getCouponById(Integer couponId) {
        return couponRepository.findById(couponId);
    }
    
    @Transactional(readOnly = true)
    public Optional<Coupon> getCouponByCode(String code) {
        LocalDateTime now = LocalDateTime.now();
        return couponRepository.findByCodeAndIsActiveTrueAndValidFromBeforeAndValidUntilAfter(
            code, now, now);
    }
    
    @Transactional
    public Coupon createCoupon(CouponRequest request) {
        if (couponRepository.findByCode(request.getCode()).isPresent()) {
            throw new RuntimeException("Coupon code already exists");
        }
        
        Coupon coupon = new Coupon();
        coupon.setCode(request.getCode().toUpperCase());
        coupon.setDescription(request.getDescription());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinPurchaseAmount(request.getMinPurchaseAmount());
        coupon.setMaxDiscountAmount(request.getMaxDiscountAmount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setValidFrom(request.getValidFrom());
        coupon.setValidUntil(request.getValidUntil());
        coupon.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        coupon.setUsedCount(0);
        
        return couponRepository.save(coupon);
    }
    
    @Transactional
    public Coupon updateCoupon(Integer couponId, CouponRequest request) {
        Coupon coupon = couponRepository.findById(couponId)
            .orElseThrow(() -> new RuntimeException("Coupon not found"));
        
        if (!coupon.getCode().equals(request.getCode().toUpperCase())) {
            if (couponRepository.findByCode(request.getCode()).isPresent()) {
                throw new RuntimeException("Coupon code already exists");
            }
        }
        
        coupon.setCode(request.getCode().toUpperCase());
        coupon.setDescription(request.getDescription());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinPurchaseAmount(request.getMinPurchaseAmount());
        coupon.setMaxDiscountAmount(request.getMaxDiscountAmount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setValidFrom(request.getValidFrom());
        coupon.setValidUntil(request.getValidUntil());
        if (request.getIsActive() != null) {
            coupon.setIsActive(request.getIsActive());
        }
        
        return couponRepository.save(coupon);
    }
    
    @Transactional
    public void deleteCoupon(Integer couponId) {
        Coupon coupon = couponRepository.findById(couponId)
            .orElseThrow(() -> new RuntimeException("Coupon not found"));
        couponRepository.delete(coupon);
    }
    
    @Transactional(readOnly = true)
    public BigDecimal calculateDiscount(String couponCode, BigDecimal cartTotal) {
        Optional<Coupon> couponOpt = getCouponByCode(couponCode);
        if (couponOpt.isEmpty()) {
            throw new RuntimeException("Invalid or expired coupon code");
        }
        
        Coupon coupon = couponOpt.get();
        
        // Check minimum purchase amount
        if (coupon.getMinPurchaseAmount() != null && 
            cartTotal.compareTo(coupon.getMinPurchaseAmount()) < 0) {
            throw new RuntimeException("Minimum purchase amount not met");
        }
        
        // Check usage limit
        if (coupon.getUsageLimit() != null && 
            coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new RuntimeException("Coupon usage limit exceeded");
        }
        
        BigDecimal discount = BigDecimal.ZERO;
        
        if ("PERCENTAGE".equals(coupon.getDiscountType())) {
            discount = cartTotal.multiply(coupon.getDiscountValue())
                .divide(BigDecimal.valueOf(100));
            
            // Apply max discount if set
            if (coupon.getMaxDiscountAmount() != null && 
                discount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                discount = coupon.getMaxDiscountAmount();
            }
        } else if ("FIXED".equals(coupon.getDiscountType())) {
            discount = coupon.getDiscountValue();
            // Don't exceed cart total
            if (discount.compareTo(cartTotal) > 0) {
                discount = cartTotal;
            }
        }
        
        return discount;
    }
    
    @Transactional
    public void incrementCouponUsage(String couponCode) {
        Optional<Coupon> couponOpt = couponRepository.findByCode(couponCode);
        if (couponOpt.isPresent()) {
            Coupon coupon = couponOpt.get();
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
        }
    }
}

