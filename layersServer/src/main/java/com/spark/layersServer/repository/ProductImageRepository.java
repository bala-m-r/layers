package com.spark.layersServer.repository;

import com.spark.layersServer.model.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Integer> {
    List<ProductImage> findByProductProductId(Integer productId);
    List<ProductImage> findByVariantVariantId(Integer variantId);
    List<ProductImage> findByProductProductIdAndVariantIsNull(Integer productId);
    void deleteByProductProductId(Integer productId);
    void deleteByVariantVariantId(Integer variantId);
    void deleteByProductProductIdAndVariantIsNull(Integer productId);
}

