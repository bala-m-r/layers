package com.spark.layersServer.repository;

import com.spark.layersServer.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Integer> {
    List<CartItem> findByCartCartId(Integer cartId);
    Optional<CartItem> findByCartCartIdAndVariantVariantId(Integer cartId, Integer variantId);
    void deleteByCartCartId(Integer cartId);
}

