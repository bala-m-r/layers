package com.spark.layersServer.service;

import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.model.Customer;
import com.spark.layersServer.model.Product;
import com.spark.layersServer.model.Wishlist;
import com.spark.layersServer.repository.CustomerRepository;
import com.spark.layersServer.repository.ProductRepository;
import com.spark.layersServer.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {
    
    @Autowired
    private WishlistRepository wishlistRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    private Customer getCurrentCustomer() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        
        return customerRepository.findByEmail(userPrincipal.getEmail())
            .orElseGet(() -> {
                Customer customer = new Customer();
                customer.setEmail(userPrincipal.getEmail());
                customer.setName(userPrincipal.getUsername());
                return customerRepository.save(customer);
            });
    }
    
    @Transactional(readOnly = true)
    public List<Wishlist> getCustomerWishlist() {
        Customer customer = getCurrentCustomer();
        return wishlistRepository.findByCustomerCustomerId(customer.getCustomerId());
    }
    
    @Transactional(readOnly = true)
    public boolean isProductInWishlist(Integer productId) {
        Customer customer = getCurrentCustomer();
        return wishlistRepository
            .findByCustomerCustomerIdAndProductProductId(
                customer.getCustomerId(), productId)
            .isPresent();
    }
    
    @Transactional
    public Wishlist addToWishlist(Integer productId) {
        Customer customer = getCurrentCustomer();
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        
        // Check if already in wishlist
        var existing = wishlistRepository
            .findByCustomerCustomerIdAndProductProductId(
                customer.getCustomerId(), productId);
        
        if (existing.isPresent()) {
            throw new RuntimeException("Product already in wishlist");
        }
        
        Wishlist wishlist = new Wishlist();
        wishlist.setCustomer(customer);
        wishlist.setProduct(product);
        
        return wishlistRepository.save(wishlist);
    }
    
    @Transactional
    public void removeFromWishlist(Integer productId) {
        Customer customer = getCurrentCustomer();
        wishlistRepository.deleteByCustomerCustomerIdAndProductProductId(
            customer.getCustomerId(), productId);
    }
}

