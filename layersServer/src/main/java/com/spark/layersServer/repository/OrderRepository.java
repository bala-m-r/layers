package com.spark.layersServer.repository;

import com.spark.layersServer.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {
    List<Order> findByCustomerCustomerId(Integer customerId);
    Optional<Order> findByRazorpayOrderId(String razorpayOrderId);
}

