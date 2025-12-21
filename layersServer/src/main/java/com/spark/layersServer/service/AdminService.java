package com.spark.layersServer.service;

import com.spark.layersServer.dto.CategoryRequest;
import com.spark.layersServer.dto.ProductRequest;
import com.spark.layersServer.dto.ProductVariantRequest;
import com.spark.layersServer.model.*;
import com.spark.layersServer.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private ProductVariantRepository productVariantRepository;
    
    @Autowired
    private ProductImageRepository productImageRepository;
    
    @Autowired
    private InventoryRepository inventoryRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private PaymentRepository paymentRepository;
    
    @Autowired
    private OrderRepository orderRepository;
    
    // Category Management
    @Transactional
    public Category createCategory(CategoryRequest request) {
        Category category = new Category();
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        
        if (request.getParentId() != null) {
            Category parent = categoryRepository.findById(request.getParentId())
                .orElseThrow(() -> new RuntimeException("Parent category not found"));
            category.setParent(parent);
        }
        
        return categoryRepository.save(category);
    }
    
    @Transactional
    public Category updateCategory(Integer categoryId, CategoryRequest request) {
        Category category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new RuntimeException("Category not found"));
        
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        
        if (request.getParentId() != null) {
            Category parent = categoryRepository.findById(request.getParentId())
                .orElseThrow(() -> new RuntimeException("Parent category not found"));
            category.setParent(parent);
        } else {
            category.setParent(null);
        }
        
        return categoryRepository.save(category);
    }
    
    @Transactional
    public void deleteCategory(Integer categoryId) {
        Category category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new RuntimeException("Category not found"));
        categoryRepository.delete(category);
    }
    
    // Product Management
    @Transactional
    public Product createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new RuntimeException("Category not found"));
        
        Product product = new Product();
        product.setCategory(category);
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setBrand(request.getBrand());
        product.setBasePrice(request.getBasePrice());
        
        product = productRepository.save(product);
        
        // Create variants
        if (request.getVariants() != null && !request.getVariants().isEmpty()) {
            for (ProductVariantRequest variantRequest : request.getVariants()) {
                ProductVariant variant = new ProductVariant();
                variant.setProduct(product);
                variant.setSize(variantRequest.getSize());
                variant.setColor(variantRequest.getColor());
                variant.setPrice(variantRequest.getPrice());
                variant = productVariantRepository.save(variant);
                
                // Create inventory
                Inventory inventory = new Inventory();
                inventory.setVariant(variant);
                inventory.setStock(variantRequest.getStock());
                inventoryRepository.save(inventory);
                
                // Create variant-specific images
                if (variantRequest.getImageUrls() != null && !variantRequest.getImageUrls().isEmpty()) {
                    for (int i = 0; i < variantRequest.getImageUrls().size(); i++) {
                        ProductImage image = new ProductImage();
                        image.setProduct(product);
                        image.setVariant(variant);
                        image.setImageUrl(variantRequest.getImageUrls().get(i));
                        image.setIsPrimary(i == 0); // First image is primary for this variant
                        productImageRepository.save(image);
                    }
                }
            }
        }
        
        // Create product-level images (fallback if no variant images)
        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            for (int i = 0; i < request.getImageUrls().size(); i++) {
                ProductImage image = new ProductImage();
                image.setProduct(product);
                image.setVariant(null); // Product-level image
                image.setImageUrl(request.getImageUrls().get(i));
                image.setIsPrimary(i == 0); // First image is primary
                productImageRepository.save(image);
            }
        }
        
        return product;
    }
    
    @Transactional
    public Product updateProduct(Integer productId, ProductRequest request) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
            product.setCategory(category);
        }
        
        if (request.getName() != null) {
            product.setName(request.getName());
        }
        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }
        if (request.getBrand() != null) {
            product.setBrand(request.getBrand());
        }
        if (request.getBasePrice() != null) {
            product.setBasePrice(request.getBasePrice());
        }
        
        product = productRepository.save(product);
        
        // Update variants and their images
        if (request.getVariants() != null && !request.getVariants().isEmpty()) {
            // Delete existing variant images
            List<ProductVariant> existingVariants = productVariantRepository.findByProductProductId(productId);
            for (ProductVariant existingVariant : existingVariants) {
                productImageRepository.deleteByVariantVariantId(existingVariant.getVariantId());
            }
            
            // Delete and recreate variants
            productVariantRepository.deleteAll(existingVariants);
            
            for (ProductVariantRequest variantRequest : request.getVariants()) {
                ProductVariant variant = new ProductVariant();
                variant.setProduct(product);
                variant.setSize(variantRequest.getSize());
                variant.setColor(variantRequest.getColor());
                variant.setPrice(variantRequest.getPrice());
                variant = productVariantRepository.save(variant);
                
                // Update inventory
                Inventory inventory = inventoryRepository.findByVariantVariantId(variant.getVariantId())
                    .orElse(new Inventory());
                inventory.setVariant(variant);
                inventory.setStock(variantRequest.getStock());
                inventoryRepository.save(inventory);
                
                // Create variant-specific images
                if (variantRequest.getImageUrls() != null && !variantRequest.getImageUrls().isEmpty()) {
                    for (int i = 0; i < variantRequest.getImageUrls().size(); i++) {
                        ProductImage image = new ProductImage();
                        image.setProduct(product);
                        image.setVariant(variant);
                        image.setImageUrl(variantRequest.getImageUrls().get(i));
                        image.setIsPrimary(i == 0);
                        productImageRepository.save(image);
                    }
                }
            }
        }
        
        // Update product-level images
        if (request.getImageUrls() != null) {
            productImageRepository.deleteByProductProductIdAndVariantIsNull(productId);
            for (int i = 0; i < request.getImageUrls().size(); i++) {
                if (request.getImageUrls().get(i) != null && !request.getImageUrls().get(i).trim().isEmpty()) {
                    ProductImage image = new ProductImage();
                    image.setProduct(product);
                    image.setVariant(null);
                    image.setImageUrl(request.getImageUrls().get(i));
                    image.setIsPrimary(i == 0);
                    productImageRepository.save(image);
                }
            }
        }
        
        return product;
    }
    
    @Transactional
    public void deleteProduct(Integer productId) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        productRepository.delete(product);
    }
    
    // User Management
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    
    @Transactional
    public User updateUserRole(Integer userId, String roleName) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Role role = roleRepository.findByRoleName(roleName)
            .orElseThrow(() -> new RuntimeException("Role not found"));
        
        user.getRoles().clear();
        user.getRoles().add(role);
        
        return userRepository.save(user);
    }
    
    // Payment Management
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
    
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
    
    @Transactional
    public void updateOrderStatus(Integer orderId, String status) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setOrderStatus(status);
        orderRepository.save(order);
    }
}

