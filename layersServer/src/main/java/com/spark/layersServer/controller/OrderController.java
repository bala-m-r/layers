package com.spark.layersServer.controller;

import com.razorpay.RazorpayException;
import com.spark.layersServer.dto.CreateOrderRequest;
import com.spark.layersServer.model.Order;
import com.spark.layersServer.service.OrderService;
import jakarta.validation.Valid;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/place")
    public ResponseEntity<?> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        try {
            com.razorpay.Order razorpayOrder = orderService.createOrder(request);
            JSONObject response = new JSONObject();
            response.put("orderId", razorpayOrder.get("id").toString());
            response.put("amount", razorpayOrder.get("amount").toString());
            response.put("currency", razorpayOrder.get("currency").toString());
            return ResponseEntity.ok(response.toMap());
        } catch (RazorpayException | RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<Order>> getCustomerOrders() {
        List<Order> orders = orderService.getCustomerOrders();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(@PathVariable Integer orderId) {
        Optional<Order> order = orderService.getOrderById(orderId);
        return order.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Integer orderId,
            @RequestParam String status) {
        try {
            orderService.updateOrderStatus(orderId, status);
            return ResponseEntity.ok("Order status updated");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}
