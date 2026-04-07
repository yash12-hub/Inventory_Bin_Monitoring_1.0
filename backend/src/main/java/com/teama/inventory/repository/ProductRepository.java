package com.teama.inventory.repository;

import com.teama.inventory.model.Product;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrue();
    List<Product> findByActiveTrueOrderByIdDesc();
    List<Product> findByBrandIdAndActiveTrueOrderByIdDesc(Long brandId);
    List<Product> findByActiveTrueAndNameContainingIgnoreCaseOrderByIdDesc(String name);
    List<Product> findByBrandIdAndActiveTrueAndNameContainingIgnoreCaseOrderByIdDesc(Long brandId, String name);
    List<Product> findByActiveTrueAndCategoryIgnoreCaseOrderByIdDesc(String category);
    Optional<Product> findByBrandIdAndNameIgnoreCase(Long brandId, String name);
}
