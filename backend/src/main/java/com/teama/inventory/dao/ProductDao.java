package com.teama.inventory.dao;

import com.teama.inventory.model.Product;
import com.teama.inventory.repository.ProductRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
@SuppressWarnings("null")
public class ProductDao {

    private final ProductRepository productRepository;

    public List<Product> findActiveProducts() {
        return productRepository.findByActiveTrueOrderByIdDesc();
    }

    public List<Product> findByBrand(Long brandId) {
        return productRepository.findByBrandIdAndActiveTrueOrderByIdDesc(brandId);
    }

    public List<Product> findByNameLike(String query) {
        return productRepository.findByActiveTrueAndNameContainingIgnoreCaseOrderByIdDesc(query);
    }

    public List<Product> findByBrandAndNameLike(Long brandId, String query) {
        return productRepository.findByBrandIdAndActiveTrueAndNameContainingIgnoreCaseOrderByIdDesc(brandId, query);
    }

    public Optional<Product> findById(Long id) {
        return productRepository.findById(id);
    }

    public Optional<Product> findByBrandAndName(Long brandId, String name) {
        return productRepository.findByBrandIdAndNameIgnoreCase(brandId, name);
    }

    public Product save(Product product) {
        return productRepository.save(product);
    }

    public long count() {
        return productRepository.findByActiveTrue().size();
    }
}
