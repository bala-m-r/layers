package com.spark.layersServer.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateOrderRequest {
    @NotNull(message = "Address ID is required")
    private Integer addressId;
    
    private String couponCode;
}

