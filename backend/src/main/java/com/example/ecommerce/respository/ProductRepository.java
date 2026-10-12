package com.example.ecommerce.respository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.ecommerce.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
}