package com.spark.layersServer.service;

import com.spark.layersServer.model.Product;
import com.spark.layersServer.model.ProductVariant;
import com.spark.layersServer.repository.ProductRepository;
import com.spark.layersServer.repository.ProductVariantRepository;
import com.spark.layersServer.repository.ProductImageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private ProductVariantRepository productVariantRepository;
    
    @Autowired
    private ProductImageRepository productImageRepository;
    
    public Page<Product> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable);
    }
    
    public Page<Product> getProductsByCategory(Integer categoryId, Pageable pageable) {
        return productRepository.findByCategoryCategoryId(categoryId, pageable);
    }
    
    public Page<Product> getProductsByCategoryAndPriceRange(Integer categoryId, 
                                                           BigDecimal minPrice, 
                                                           BigDecimal maxPrice, 
                                                           Pageable pageable) {
        return productRepository.findByCategoryAndPriceRange(categoryId, minPrice, maxPrice, pageable);
    }
    
    @Transactional(readOnly = true)
    public Optional<Product> getProductById(Integer productId) {
        return productRepository.findById(productId);
    }
    
    @Transactional(readOnly = true)
    public Product getProductWithDetails(Integer productId) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        
        // Load variants with their images
        List<ProductVariant> variants = productVariantRepository.findByProductProductId(productId);
        for (ProductVariant variant : variants) {
            // Load variant-specific images
            List<com.spark.layersServer.model.ProductImage> variantImages = 
                productImageRepository.findByVariantVariantId(variant.getVariantId());
            variant.setImages(variantImages);
        }
        product.setVariants(variants);
        
        // Load product-level images (images not associated with any variant)
        List<com.spark.layersServer.model.ProductImage> productImages = 
            productImageRepository.findByProductProductIdAndVariantIsNull(productId);
        product.setImages(productImages);
        
        return product;
    }
    
    public Page<Product> searchProducts(String searchTerm, Integer categoryId, 
                                       BigDecimal minPrice, BigDecimal maxPrice, 
                                       String brand, Pageable pageable) {
        return productRepository.searchProducts(
            searchTerm, categoryId, minPrice, maxPrice, brand, pageable);
    }
}

