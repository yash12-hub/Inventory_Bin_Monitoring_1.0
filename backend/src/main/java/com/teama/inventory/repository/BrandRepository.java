package com.teama.inventory.repository;

import com.teama.inventory.model.Brand;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    Optional<Brand> findByNameIgnoreCase(String name);
    List<Brand> findByActiveTrueOrderByNameAsc();
}
