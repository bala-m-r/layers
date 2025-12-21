package com.spark.layersServer.controller;

import com.spark.layersServer.dto.ReviewRequest;
import com.spark.layersServer.model.Review;
import com.spark.layersServer.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {
    
    @Autowired
    private ReviewService reviewService;
    
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<Review>> getProductReviews(@PathVariable Integer productId) {
        List<Review> reviews = reviewService.getProductReviews(productId);
        return ResponseEntity.ok(reviews);
    }
    
    @GetMapping("/product/{productId}/rating")
    public ResponseEntity<?> getProductRating(@PathVariable Integer productId) {
        Double avgRating = reviewService.getProductAverageRating(productId);
        Long reviewCount = reviewService.getProductReviewCount(productId);
        return ResponseEntity.ok(new java.util.HashMap<String, Object>() {{
            put("averageRating", avgRating);
            put("reviewCount", reviewCount);
        }});
    }
    
    @GetMapping("/my")
    public ResponseEntity<List<Review>> getMyReviews() {
        List<Review> reviews = reviewService.getCustomerReviews();
        return ResponseEntity.ok(reviews);
    }
    
    @PostMapping
    public ResponseEntity<?> createReview(@Valid @RequestBody ReviewRequest request) {
        try {
            Review review = reviewService.createReview(request);
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @PutMapping("/{reviewId}")
    public ResponseEntity<?> updateReview(@PathVariable Integer reviewId,
                                         @Valid @RequestBody ReviewRequest request) {
        try {
            Review review = reviewService.updateReview(reviewId, request);
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<?> deleteReview(@PathVariable Integer reviewId) {
        try {
            reviewService.deleteReview(reviewId);
            return ResponseEntity.ok("Review deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @PutMapping("/{reviewId}/approve")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> approveReview(@PathVariable Integer reviewId) {
        try {
            reviewService.approveReview(reviewId);
            return ResponseEntity.ok("Review approved");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}

