package com.spark.layersServer.service;

import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.dto.ReviewRequest;
import com.spark.layersServer.model.Customer;
import com.spark.layersServer.model.Product;
import com.spark.layersServer.model.Review;
import com.spark.layersServer.repository.CustomerRepository;
import com.spark.layersServer.repository.ProductRepository;
import com.spark.layersServer.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ReviewService {
    
    @Autowired
    private ReviewRepository reviewRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    private Customer getCurrentCustomer() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        
        return customerRepository.findByEmail(userPrincipal.getEmail())
            .orElseThrow(() -> new RuntimeException("Customer not found"));
    }
    
    @Transactional(readOnly = true)
    public List<Review> getProductReviews(Integer productId) {
        return reviewRepository.findByProductProductIdAndIsApprovedTrue(productId);
    }
    
    @Transactional(readOnly = true)
    public List<Review> getCustomerReviews() {
        Customer customer = getCurrentCustomer();
        return reviewRepository.findByCustomerCustomerId(customer.getCustomerId());
    }
    
    @Transactional(readOnly = true)
    public Optional<Review> getReviewById(Integer reviewId) {
        return reviewRepository.findById(reviewId);
    }
    
    @Transactional
    public Review createReview(ReviewRequest request) {
        Customer customer = getCurrentCustomer();
        Product product = productRepository.findById(request.getProductId())
            .orElseThrow(() -> new RuntimeException("Product not found"));
        
        // Check if customer already reviewed this product
        Optional<Review> existingReview = reviewRepository
            .findByProductProductIdAndCustomerCustomerId(
                request.getProductId(), customer.getCustomerId());
        
        if (existingReview.isPresent()) {
            throw new RuntimeException("You have already reviewed this product");
        }
        
        // Check if customer has purchased this product (for verified purchase badge)
        boolean hasPurchased = false; // TODO: Implement purchase verification
        
        Review review = new Review();
        review.setProduct(product);
        review.setCustomer(customer);
        review.setRating(request.getRating());
        review.setTitle(request.getTitle());
        review.setComment(request.getComment());
        review.setIsVerifiedPurchase(hasPurchased);
        review.setIsApproved(false); // Require admin approval
        
        return reviewRepository.save(review);
    }
    
    @Transactional
    public Review updateReview(Integer reviewId, ReviewRequest request) {
        Customer customer = getCurrentCustomer();
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        
        // Only allow customer to update their own review
        if (!review.getCustomer().getCustomerId().equals(customer.getCustomerId())) {
            throw new RuntimeException("Unauthorized to update this review");
        }
        
        review.setRating(request.getRating());
        review.setTitle(request.getTitle());
        review.setComment(request.getComment());
        review.setIsApproved(false); // Reset approval after update
        
        return reviewRepository.save(review);
    }
    
    @Transactional
    public void deleteReview(Integer reviewId) {
        Customer customer = getCurrentCustomer();
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        
        // Only allow customer to delete their own review
        if (!review.getCustomer().getCustomerId().equals(customer.getCustomerId())) {
            throw new RuntimeException("Unauthorized to delete this review");
        }
        
        reviewRepository.delete(review);
    }
    
    @Transactional
    public void approveReview(Integer reviewId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new RuntimeException("Review not found"));
        review.setIsApproved(true);
        reviewRepository.save(review);
    }
    
    @Transactional(readOnly = true)
    public Double getProductAverageRating(Integer productId) {
        List<Review> reviews = reviewRepository.findByProductProductIdAndIsApprovedTrue(productId);
        if (reviews.isEmpty()) {
            return 0.0;
        }
        return reviews.stream()
            .mapToInt(Review::getRating)
            .average()
            .orElse(0.0);
    }
    
    @Transactional(readOnly = true)
    public Long getProductReviewCount(Integer productId) {
        return reviewRepository.countByProductProductIdAndIsApprovedTrue(productId);
    }
}

