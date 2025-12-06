package com.spark.layersServer.service;

import com.razorpay.RazorpayException;
import com.spark.layersServer.model.Order;
import com.spark.layersServer.model.Payment;
import com.spark.layersServer.repository.OrderRepository;
import com.spark.layersServer.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

@Service
public class PaymentService {
    
    @Autowired
    private PaymentRepository paymentRepository;
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;
    
    @Transactional
    public Payment verifyPayment(String razorpayOrderId, String razorpayPaymentId, 
                                 String razorpaySignature) throws RazorpayException {
        Order order = orderRepository.findByRazorpayOrderId(razorpayOrderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // Verify signature
        String generatedSignature = generateSignature(razorpayOrderId + "|" + razorpayPaymentId);
        
        if (!generatedSignature.equals(razorpaySignature)) {
            throw new RuntimeException("Invalid payment signature");
        }
        
        // Create payment record
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setRazorpayPaymentId(razorpayPaymentId);
        payment.setRazorpaySignature(razorpaySignature);
        payment.setAmount(order.getTotalAmount());
        payment.setCurrency("INR");
        payment.setStatus("SUCCESS");
        
        payment = paymentRepository.save(payment);
        
        // Update order status
        order.setOrderStatus("CONFIRMED");
        orderRepository.save(order);
        
        return payment;
    }
    
    private String generateSignature(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(
                razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error generating signature", e);
        }
    }
    
    @Transactional(readOnly = true)
    public Optional<Payment> getPaymentByRazorpayId(String razorpayPaymentId) {
        return paymentRepository.findByRazorpayPaymentId(razorpayPaymentId);
    }
}

