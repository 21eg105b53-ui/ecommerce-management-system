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

import com.example.ecommerce.entity.Cart;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.respository.CartRepository;
import com.example.ecommerce.respository.ProductRepository;
import com.example.ecommerce.respository.UserRepository;

@RestController
@RequestMapping("/cart")
public class CartController {
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public CartController(CartRepository cartRepository,UserRepository userRepository,ProductRepository productRepository) {

        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @PostMapping
    public Cart addCartItem(@RequestBody Cart cart) {
        if (cart.getUser() != null) {
            Long userId = cart.getUser().getUserId();
            User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            cart.setUser(user);
        }

        if (cart.getProduct() != null) {
            Long productId = cart.getProduct().getProductId();
          Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Product not found"));
            cart.setProduct(product);
        }
        return cartRepository.save(cart);
    }

    @GetMapping
    public List<Cart> getAllCartItems() {
        return cartRepository.findAll();
    }

    @GetMapping("/{id}")
    public Cart getCartItemById(@PathVariable Long id) {
        return cartRepository.findById(id) .orElseThrow(() -> new RuntimeException("Cart item not found"));
    }

    @PutMapping("/{id}")
    public Cart updateCartItem(@PathVariable Long id,@RequestBody Cart cart) {

        Cart existing = cartRepository.findById(id).orElseThrow(() -> new RuntimeException("Cart item not found"));
        existing.setQuantity(cart.getQuantity());

        if (cart.getUser() != null) {
            Long userId = cart.getUser().getUserId();
            User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
            existing.setUser(user);
        }

        if (cart.getProduct() != null) {
            Long productId = cart.getProduct().getProductId();
    Product product = productRepository.findById(productId).orElseThrow(() -> new RuntimeException("Product not found"));
            existing.setProduct(product);
        }
        return cartRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public String deleteCartItem(@PathVariable Long id) {
        if (!cartRepository.existsById(id)) {
            throw new RuntimeException("Cart item not found");
        }
        cartRepository.deleteById(id);
        return ("Cart item deleted successfully");
    }
}