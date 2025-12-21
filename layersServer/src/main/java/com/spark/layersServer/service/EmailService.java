package com.spark.layersServer.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    
    @Autowired(required = false)
    private JavaMailSender mailSender;
    
    @Value("${spring.mail.from:noreply@layers.com}")
    private String fromEmail;
    
    public void sendEmail(String to, String subject, String text) {
        if (mailSender == null) {
            System.out.println("Email not configured. Would send to: " + to);
            System.out.println("Subject: " + subject);
            System.out.println("Body: " + text);
            return;
        }
        
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        
        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }
    
    public void sendOrderConfirmation(String to, String orderId, String totalAmount) {
        String subject = "Order Confirmation - Order #" + orderId;
        String text = "Thank you for your order!\n\n" +
                     "Order ID: #" + orderId + "\n" +
                     "Total Amount: ₹" + totalAmount + "\n\n" +
                     "We'll send you another email when your order ships.\n\n" +
                     "Thank you for shopping with Layers!";
        sendEmail(to, subject, text);
    }
    
    public void sendOrderStatusUpdate(String to, String orderId, String status) {
        String subject = "Order Status Update - Order #" + orderId;
        String text = "Your order status has been updated.\n\n" +
                     "Order ID: #" + orderId + "\n" +
                     "Status: " + status + "\n\n" +
                     "Thank you for shopping with Layers!";
        sendEmail(to, subject, text);
    }
    
    public void sendWelcomeEmail(String to, String username) {
        String subject = "Welcome to Layers!";
        String text = "Hello " + username + ",\n\n" +
                     "Welcome to Layers! We're excited to have you join our community.\n\n" +
                     "Start exploring our collection of premium men's fashion.\n\n" +
                     "Happy Shopping!\n" +
                     "The Layers Team";
        sendEmail(to, subject, text);
    }
}

