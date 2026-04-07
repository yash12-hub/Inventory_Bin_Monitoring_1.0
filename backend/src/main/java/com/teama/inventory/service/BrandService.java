package com.teama.inventory.service;

import com.teama.inventory.dao.BrandDao;
import com.teama.inventory.dao.ProductDao;
import com.teama.inventory.dto.BrandSummaryDto;
import com.teama.inventory.dto.CreateBrandRequestDto;
import com.teama.inventory.dto.ProductResponseDto;
import com.teama.inventory.exception.BadRequestException;
import com.teama.inventory.exception.ResourceNotFoundException;
import com.teama.inventory.model.Brand;
import com.teama.inventory.model.Product;
import com.teama.inventory.model.TransactionType;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BrandService {

    private final BrandDao brandDao;
    private final ProductDao productDao;
    private final TransactionService transactionService;

    @Transactional(readOnly = true)
    public List<BrandSummaryDto> listBrands() {
        return brandDao.findActiveBrands().stream().map(this::toSummary).toList();
    }

    @Transactional
    public ProductResponseDto createBrandWithInitialProduct(CreateBrandRequestDto request) {
        String brandName = request.brandName().trim();
        brandDao.findByName(brandName).ifPresent(existing -> {
            throw new BadRequestException("Brand already exists: " + brandName);
        });

        if (Boolean.TRUE.equals(request.initialProduct().autoOrderEnabled()) && request.initialProduct().autoOrderQty() <= 0) {
            throw new BadRequestException("Auto order quantity should be greater than zero when auto-order is enabled");
        }

        Brand brand = new Brand();
        brand.setName(brandName);
        brand.setActive(true);
        Brand savedBrand = brandDao.save(brand);

        Product product = new Product();
        product.setBrand(savedBrand);
        product.setName(request.initialProduct().name().trim());
        product.setCategory(request.initialProduct().category().trim());
        product.setStock(request.initialProduct().stock());
        product.setMinQty(request.initialProduct().minQty());
        product.setPrice(request.initialProduct().price());
        product.setAutoOrderEnabled(request.initialProduct().autoOrderEnabled());
        product.setAutoOrderQty(request.initialProduct().autoOrderQty());
        product.setActive(true);
        Product savedProduct = productDao.save(product);

        transactionService.logBrandTransaction(savedBrand.getName(), savedProduct.getName(), savedProduct.getCategory(), TransactionType.NEW_BRAND, "New brand created");
        transactionService.logTransaction(savedProduct, TransactionType.NEW_SERIES, savedProduct.getStock(), null, savedProduct.getStock(), "Initial series for brand creation");

        return toProductResponse(savedProduct);
    }

    @Transactional
    public void deleteBrand(Long brandId) {
        Brand brand = brandDao.findById(brandId)
            .orElseThrow(() -> new ResourceNotFoundException("Brand not found for id: " + brandId));
        if (!brand.isActive()) {
            throw new ResourceNotFoundException("Brand is inactive for id: " + brandId);
        }

        List<Product> products = productDao.findByBrand(brandId);
        products.forEach(product -> {
            product.setActive(false);
            productDao.save(product);
        });

        brand.setActive(false);
        brandDao.save(brand);
        transactionService.logBrandTransaction(brand.getName(), "", "", TransactionType.DELETE_BRAND, "Brand deleted");
    }

    private BrandSummaryDto toSummary(Brand brand) {
        List<Product> products = productDao.findByBrand(brand.getId());
        long totalStock = products.stream().mapToLong(Product::getStock).sum();
        long totalCategories = products.stream().map(Product::getCategory).distinct().count();
        return new BrandSummaryDto(brand.getId(), brand.getName(), products.size(), totalCategories, totalStock);
    }

    private ProductResponseDto toProductResponse(Product product) {
        String status = product.getStock() <= 0 ? "OUT_OF_STOCK" : (product.getStock() <= product.getMinQty() ? "LOW_STOCK" : "IN_STOCK");
        return new ProductResponseDto(
            product.getId(),
            product.getBrand().getId(),
            product.getBrand().getName(),
            product.getName(),
            product.getCategory(),
            product.getStock(),
            product.getMinQty(),
            product.getPrice(),
            product.isAutoOrderEnabled(),
            product.getAutoOrderQty(),
            status
        );
    }
}
