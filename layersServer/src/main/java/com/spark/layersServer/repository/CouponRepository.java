package com.spark.layersServer.repository;

import com.spark.layersServer.model.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Integer> {
    Optional<Coupon> findByCode(String code);
    Optional<Coupon> findByCodeAndIsActiveTrue(String code);
    Optional<Coupon> findByCodeAndIsActiveTrueAndValidFromBeforeAndValidUntilAfter(
        String code, LocalDateTime now1, LocalDateTime now2);
}

