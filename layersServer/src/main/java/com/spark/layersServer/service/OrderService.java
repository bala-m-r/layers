package com.spark.layersServer.service;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.spark.layersServer.config.UserPrincipal;
import com.spark.layersServer.dto.CreateOrderRequest;
import com.spark.layersServer.model.*;
import com.spark.layersServer.repository.*;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    @Autowired
    private AddressRepository addressRepository;
    
    @Autowired
    private CartRepository cartRepository;
    
    @Autowired
    private CartItemRepository cartItemRepository;
    
    @Autowired
    private InventoryRepository inventoryRepository;
    
    @Autowired
    private ProductVariantRepository productVariantRepository;
    
    @Autowired
    private com.spark.layersServer.service.CouponService couponService;
    
    @Autowired
    private com.spark.layersServer.repository.CouponRepository couponRepository;
    
    @Autowired
    private com.spark.layersServer.repository.OrderCouponRepository orderCouponRepository;
    
    @Autowired(required = false)
    private com.spark.layersServer.service.EmailService emailService;
    
    @Value("${razorpay.key.id}")
    private String razorpayKeyId;
    
    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;
    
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
    
    @Transactional
    public com.razorpay.Order createOrder(CreateOrderRequest request) throws RazorpayException {
        Customer customer = getCurrentCustomer();
        Address address = addressRepository.findById(request.getAddressId())
            .orElseThrow(() -> new RuntimeException("Address not found"));
        
        Cart cart = cartRepository.findByCustomerCustomerId(customer.getCustomerId())
            .orElseThrow(() -> new RuntimeException("Cart is empty"));
        
        List<CartItem> cartItems = cartItemRepository.findByCartCartId(cart.getCartId());
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }
        
        // Calculate total amount
        BigDecimal subtotal = cartItems.stream()
            .map(item -> item.getVariant().getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Apply coupon discount if provided
        BigDecimal discountAmount = BigDecimal.ZERO;
        if (request.getCouponCode() != null && !request.getCouponCode().trim().isEmpty()) {
            try {
                discountAmount = couponService.calculateDiscount(request.getCouponCode(), subtotal);
            } catch (RuntimeException e) {
                throw new RuntimeException("Coupon error: " + e.getMessage());
            }
        }
        
        BigDecimal totalAmount = subtotal.subtract(discountAmount);
        if (totalAmount.compareTo(BigDecimal.ZERO) < 0) {
            totalAmount = BigDecimal.ZERO;
        }
        
        // Create Razorpay order
        RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", totalAmount.multiply(BigDecimal.valueOf(100)).intValue()); // Amount in paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "receipt_" + System.currentTimeMillis());
        
        com.razorpay.Order razorpayOrder = razorpay.orders.create(orderRequest);
        
        // Create order in database
        Order order = new Order();
        order.setCustomer(customer);
        order.setAddress(address);
        order.setTotalAmount(totalAmount);
        order.setDiscountAmount(discountAmount);
        order.setOrderStatus("PENDING");
        order.setRazorpayOrderId(razorpayOrder.get("id"));
        
        // Apply coupon if provided
        if (request.getCouponCode() != null && !request.getCouponCode().trim().isEmpty() && discountAmount.compareTo(BigDecimal.ZERO) > 0) {
            var couponOpt = couponRepository.findByCode(request.getCouponCode().toUpperCase());
            if (couponOpt.isPresent()) {
                com.spark.layersServer.model.OrderCoupon orderCoupon = new com.spark.layersServer.model.OrderCoupon();
                orderCoupon.setOrder(order);
                orderCoupon.setCoupon(couponOpt.get());
                orderCoupon.setDiscountAmount(discountAmount);
                order.getOrderCoupons().add(orderCoupon);
                couponService.incrementCouponUsage(request.getCouponCode().toUpperCase());
            }
        }
        
        // Create order items and deduct inventory
        for (CartItem cartItem : cartItems) {
            ProductVariant variant = cartItem.getVariant();
            
            // Lock and deduct inventory
            Inventory inventory = inventoryRepository
                .findWithLockByVariantVariantId(variant.getVariantId())
                .orElseThrow(() -> new RuntimeException("Inventory not found"));
            
            if (inventory.getStock() < cartItem.getQuantity()) {
                throw new RuntimeException("Insufficient stock for variant: " + variant.getVariantId());
            }
            
            inventory.setStock(inventory.getStock() - cartItem.getQuantity());
            inventoryRepository.save(inventory);
            
            // Create order item
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setVariant(variant);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(variant.getPrice());
            order.getItems().add(orderItem);
        }
        
        order = orderRepository.save(order);
        
        // Clear cart
        cartItemRepository.deleteByCartCartId(cart.getCartId());
        
        // Send order confirmation email
        if (emailService != null) {
            emailService.sendOrderConfirmation(
                customer.getEmail(),
                order.getOrderId().toString(),
                totalAmount.toString()
            );
        }
        
        return razorpayOrder;
    }
    
    @Transactional(readOnly = true)
    public List<Order> getCustomerOrders() {
        Customer customer = getCurrentCustomer();
        return orderRepository.findByCustomerCustomerId(customer.getCustomerId());
    }
    
    @Transactional(readOnly = true)
    public Optional<Order> getOrderById(Integer orderId) {
        return orderRepository.findById(orderId);
    }
    
    @Transactional
    public void updateOrderStatus(Integer orderId, String status) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setOrderStatus(status);
        orderRepository.save(order);
        
        // Send status update email
        if (emailService != null) {
            emailService.sendOrderStatusUpdate(
                order.getCustomer().getEmail(),
                order.getOrderId().toString(),
                status
            );
        }
    }
}

