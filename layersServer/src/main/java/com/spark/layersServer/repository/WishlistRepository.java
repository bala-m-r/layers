package com.spark.layersServer.repository;

import com.spark.layersServer.model.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Integer> {
    List<Wishlist> findByCustomerCustomerId(Integer customerId);
    Optional<Wishlist> findByCustomerCustomerIdAndProductProductId(Integer customerId, Integer productId);
    void deleteByCustomerCustomerIdAndProductProductId(Integer customerId, Integer productId);
}

