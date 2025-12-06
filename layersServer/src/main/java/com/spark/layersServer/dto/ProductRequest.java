package com.spark.layersServer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class ProductRequest {
    @NotNull(message = "Category ID is required")
    private Integer categoryId;
    
    @NotBlank(message = "Product name is required")
    private String name;
    
    private String description;
    
    private String brand;
    
    @NotNull(message = "Base price is required")
    @Positive(message = "Base price must be positive")
    private BigDecimal basePrice;
    
    private List<ProductVariantRequest> variants;
    
    private List<String> imageUrls;
}

