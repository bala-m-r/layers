package com.spark.layersServer.repository;

import com.spark.layersServer.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Integer> {
    List<Review> findByProductProductIdAndIsApprovedTrue(Integer productId);
    List<Review> findByCustomerCustomerId(Integer customerId);
    Optional<Review> findByProductProductIdAndCustomerCustomerId(Integer productId, Integer customerId);
    long countByProductProductIdAndIsApprovedTrue(Integer productId);
}

