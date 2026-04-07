package com.teama.inventory.dao;

import com.teama.inventory.model.Brand;
import com.teama.inventory.repository.BrandRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
@SuppressWarnings("null")
public class BrandDao {

    private final BrandRepository brandRepository;

    public List<Brand> findActiveBrands() {
        return brandRepository.findByActiveTrueOrderByNameAsc();
    }

    public Optional<Brand> findById(Long id) {
        return brandRepository.findById(id);
    }

    public Optional<Brand> findByName(String name) {
        return brandRepository.findByNameIgnoreCase(name);
    }

    public Brand save(Brand brand) {
        return brandRepository.save(brand);
    }

    public long count() {
        return brandRepository.count();
    }
}
