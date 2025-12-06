package com.spark.layersServer.service;

import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.dto.AddToCartRequest;
import com.spark.layersServer.model.Cart;
import com.spark.layersServer.model.CartItem;
import com.spark.layersServer.model.Customer;
import com.spark.layersServer.model.Inventory;
import com.spark.layersServer.model.ProductVariant;
import com.spark.layersServer.repository.CartItemRepository;
import com.spark.layersServer.repository.CartRepository;
import com.spark.layersServer.repository.CustomerRepository;
import com.spark.layersServer.repository.InventoryRepository;
import com.spark.layersServer.repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class CartService {
    
    @Autowired
    private CartRepository cartRepository;
    
    @Autowired
    private CartItemRepository cartItemRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    @Autowired
    private ProductVariantRepository productVariantRepository;
    
    @Autowired
    private InventoryRepository inventoryRepository;
    
    private Customer getCurrentCustomer() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        
        return customerRepository.findByEmail(userPrincipal.getEmail())
            .orElseGet(() -> {
                // Create customer if doesn't exist
                Customer customer = new Customer();
                customer.setEmail(userPrincipal.getEmail());
                customer.setName(userPrincipal.getUsername());
                return customerRepository.save(customer);
            });
    }
    
    private Cart getOrCreateCart(Customer customer) {
        return cartRepository.findByCustomerCustomerId(customer.getCustomerId())
            .orElseGet(() -> {
                Cart cart = new Cart();
                cart.setCustomer(customer);
                return cartRepository.save(cart);
            });
    }
    
    @Transactional
    public Cart addToCart(AddToCartRequest request) {
        Customer customer = getCurrentCustomer();
        Cart cart = getOrCreateCart(customer);
        
        ProductVariant variant = productVariantRepository.findById(request.getVariantId())
            .orElseThrow(() -> new RuntimeException("Product variant not found"));
        
        // Check inventory
        Inventory inventory = inventoryRepository.findByVariantVariantId(request.getVariantId())
            .orElseThrow(() -> new RuntimeException("Inventory not found"));
        
        if (inventory.getStock() < request.getQuantity()) {
            throw new RuntimeException("Insufficient stock. Available: " + inventory.getStock());
        }
        
        // Check if item already exists in cart
        Optional<CartItem> existingItem = cartItemRepository
            .findByCartCartIdAndVariantVariantId(cart.getCartId(), request.getVariantId());
        
        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQuantity = item.getQuantity() + request.getQuantity();
            if (inventory.getStock() < newQuantity) {
                throw new RuntimeException("Insufficient stock. Available: " + inventory.getStock());
            }
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        } else {
            CartItem cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setVariant(variant);
            cartItem.setQuantity(request.getQuantity());
            cartItemRepository.save(cartItem);
        }
        
        return cartRepository.findById(cart.getCartId()).orElse(cart);
    }
    
    @Transactional(readOnly = true)
    public Cart getCart() {
        Customer customer = getCurrentCustomer();
        return cartRepository.findByCustomerCustomerId(customer.getCustomerId())
            .orElseGet(() -> {
                Cart cart = new Cart();
                cart.setCustomer(customer);
                return cart;
            });
    }
    
    @Transactional
    public void removeFromCart(Integer cartItemId) {
        cartItemRepository.deleteById(cartItemId);
    }
    
    @Transactional
    public void updateCartItemQuantity(Integer cartItemId, Integer quantity) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
            .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        Inventory inventory = inventoryRepository
            .findByVariantVariantId(cartItem.getVariant().getVariantId())
            .orElseThrow(() -> new RuntimeException("Inventory not found"));
        
        if (inventory.getStock() < quantity) {
            throw new RuntimeException("Insufficient stock. Available: " + inventory.getStock());
        }
        
        cartItem.setQuantity(quantity);
        cartItemRepository.save(cartItem);
    }
    
    @Transactional
    public void clearCart() {
        Customer customer = getCurrentCustomer();
        Cart cart = cartRepository.findByCustomerCustomerId(customer.getCustomerId())
            .orElseThrow(() -> new RuntimeException("Cart not found"));
        cartItemRepository.deleteByCartCartId(cart.getCartId());
    }
}

