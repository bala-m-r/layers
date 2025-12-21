package com.spark.layersServer.controller;

import com.spark.layersServer.model.Wishlist;
import com.spark.layersServer.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    
    @Autowired
    private WishlistService wishlistService;
    
    @GetMapping
    public ResponseEntity<List<Wishlist>> getWishlist() {
        List<Wishlist> wishlist = wishlistService.getCustomerWishlist();
        return ResponseEntity.ok(wishlist);
    }
    
    @GetMapping("/check/{productId}")
    public ResponseEntity<?> checkWishlist(@PathVariable Integer productId) {
        boolean inWishlist = wishlistService.isProductInWishlist(productId);
        return ResponseEntity.ok(new java.util.HashMap<String, Object>() {{
            put("inWishlist", inWishlist);
        }});
    }
    
    @PostMapping("/add/{productId}")
    public ResponseEntity<?> addToWishlist(@PathVariable Integer productId) {
        try {
            Wishlist wishlist = wishlistService.addToWishlist(productId);
            return ResponseEntity.ok(wishlist);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/remove/{productId}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable Integer productId) {
        try {
            wishlistService.removeFromWishlist(productId);
            return ResponseEntity.ok("Removed from wishlist");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}

