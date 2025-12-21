package com.spark.layersServer.repository;

import com.spark.layersServer.model.OrderCoupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderCouponRepository extends JpaRepository<OrderCoupon, Integer> {
}

