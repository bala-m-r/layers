package com.spark.layersServer.repository;

import com.spark.layersServer.model.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Integer> {
    Optional<Inventory> findByVariantVariantId(Integer variantId);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Inventory> findWithLockByVariantVariantId(Integer variantId);
    
    @Modifying
    @Query("UPDATE Inventory i SET i.stock = i.stock - :quantity WHERE i.variant.variantId = :variantId AND i.stock >= :quantity")
    int deductStock(@Param("variantId") Integer variantId, @Param("quantity") Integer quantity);
}

