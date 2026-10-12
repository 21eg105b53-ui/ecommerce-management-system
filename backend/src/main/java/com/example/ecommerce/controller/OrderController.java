package com.example.ecommerce.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ecommerce.entity.Order;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.respository.OrderRepository;
import com.example.ecommerce.respository.ProductRepository;
import com.example.ecommerce.respository.UserRepository;

@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public OrderController(
            OrderRepository orderRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @PostMapping
    public Order addOrder(@RequestBody Order order) {

        if (order.getUser() != null) {
            Long userId = order.getUser().getUserId();
            User user = userRepository.findById(userId) .orElseThrow(() -> new RuntimeException("User not found"));
            order.setUser(user);
        }

        if (order.getProduct() != null) {
           Long productId = order.getProduct().getProductId();
           Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Product not found"));
            order.setProduct(product);
        }
        return orderRepository.save(order);
    }

    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @GetMapping("/{id}")
    public Order getOrderById(@PathVariable Long id) {

        return orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));
    }

    @PutMapping("/{id}")
    public Order updateOrder(
            @PathVariable Long id,
            @RequestBody Order order) {

        Order existing = orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));

        existing.setQuantity(order.getQuantity());
        existing.setTotalPrice(order.getTotalPrice());
        existing.setStatus(order.getStatus());

        if (order.getUser() != null) {
            Long userId = order.getUser().getUserId();
            User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            existing.setUser(user);
        }

        if (order.getProduct() != null) {
         Long productId = order.getProduct().getProductId();
         Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Product not found"));
            existing.setProduct(product);
        }
        return orderRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public String deleteOrder(@PathVariable Long id) {

        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found");
        }
        orderRepository.deleteById(id);
        
        return ("Order deleted successfully");
    }
}