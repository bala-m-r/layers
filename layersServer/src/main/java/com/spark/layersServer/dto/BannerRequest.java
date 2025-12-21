package com.spark.layersServer.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class BannerRequest {
    @Size(max = 200, message = "Title must be less than 200 characters")
    private String title;

    private String description;

    @NotBlank(message = "Image URL is required")
    @Size(max = 500, message = "Image URL must be less than 500 characters")
    private String imageUrl;

    @Size(max = 500, message = "Link URL must be less than 500 characters")
    private String linkUrl;

    @NotBlank(message = "Position is required")
    private String position;

    private Integer displayOrder = 0;

    private Boolean isActive = true;

    private LocalDateTime validFrom;

    private LocalDateTime validUntil;
}

