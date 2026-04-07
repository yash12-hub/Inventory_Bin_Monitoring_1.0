package com.teama.inventory.service;

import com.teama.inventory.dao.BrandDao;
import com.teama.inventory.dao.ProductDao;
import com.teama.inventory.dto.AddStockRequestDto;
import com.teama.inventory.dto.CreateProductRequestDto;
import com.teama.inventory.dto.ProductResponseDto;
import com.teama.inventory.dto.SellStockRequestDto;
import com.teama.inventory.dto.UpdateProductRequestDto;
import com.teama.inventory.exception.BadRequestException;
import com.teama.inventory.exception.ResourceNotFoundException;
import com.teama.inventory.model.Brand;
import com.teama.inventory.model.NotificationType;
import com.teama.inventory.model.Product;
import com.teama.inventory.model.TransactionType;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductDao productDao;
    private final BrandDao brandDao;
    private final TransactionService transactionService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<ProductResponseDto> listProducts(Long brandId, String search) {
        List<Product> products;
        String searchQuery = search == null ? null : search.trim();
        if (brandId != null && searchQuery != null && !searchQuery.isBlank()) {
            products = productDao.findByBrandAndNameLike(brandId, searchQuery);
        } else if (brandId != null) {
            products = productDao.findByBrand(brandId);
        } else if (searchQuery != null && !searchQuery.isBlank()) {
            products = productDao.findByNameLike(searchQuery);
        } else {
            products = productDao.findActiveProducts();
        }
        return products.stream().map(this::toDto).toList();
    }

    @Transactional
    public ProductResponseDto createProduct(CreateProductRequestDto request) {
        Brand brand = brandDao.findById(request.brandId())
            .orElseThrow(() -> new ResourceNotFoundException("Brand not found for id: " + request.brandId()));

        validateAutoOrder(request.autoOrderEnabled(), request.autoOrderQty());

        productDao.findByBrandAndName(brand.getId(), request.name())
            .ifPresent(existing -> {
                throw new BadRequestException("Product already exists for this brand: " + request.name());
            });

        Product product = new Product();
        product.setBrand(brand);
        product.setName(request.name().trim());
        product.setCategory(request.category().trim());
        product.setStock(request.stock());
        product.setMinQty(request.minQty());
        product.setPrice(request.price());
        product.setAutoOrderEnabled(request.autoOrderEnabled());
        product.setAutoOrderQty(request.autoOrderQty());
        product.setActive(true);

        Product saved = productDao.save(product);

        transactionService.logTransaction(saved, TransactionType.NEW_SERIES, saved.getStock(), null, saved.getStock(), "New series added");
        createStockStateNotification(saved);
        return toDto(saved);
    }

    @Transactional
    public ProductResponseDto updateProduct(Long productId, UpdateProductRequestDto request) {
        validateAutoOrder(request.autoOrderEnabled(), request.autoOrderQty());

        Product product = getActiveProduct(productId);
        product.setName(request.name().trim());
        product.setCategory(request.category().trim());
        product.setMinQty(request.minQty());
        product.setPrice(request.price());
        product.setAutoOrderEnabled(request.autoOrderEnabled());
        product.setAutoOrderQty(request.autoOrderQty());

        return toDto(productDao.save(product));
    }

    @Transactional
    public ProductResponseDto addStock(AddStockRequestDto request) {
        Product product = getActiveProduct(request.productId());
        int updatedStock = product.getStock() + request.quantity();
        product.setStock(updatedStock);

        Product saved = productDao.save(product);
        transactionService.logTransaction(saved, TransactionType.ADD_STOCK, request.quantity(), null, updatedStock, request.note());
        createStockStateNotification(saved);
        return toDto(saved);
    }

    @Transactional
    public ProductResponseDto sellStock(SellStockRequestDto request) {
        return moveOutStock(request);
    }

    @Transactional
    public ProductResponseDto moveOutStock(SellStockRequestDto request) {
        Product product = getActiveProduct(request.productId());
        if (request.quantity() > product.getStock()) {
            throw new BadRequestException("Insufficient stock for product: " + product.getName());
        }

        int updatedStock = product.getStock() - request.quantity();
        product.setStock(updatedStock);

        BigDecimal revenue = product.getPrice().multiply(BigDecimal.valueOf(request.quantity()));
        Product saved = productDao.save(product);
        transactionService.logTransaction(saved, TransactionType.SELL, request.quantity(), revenue, updatedStock, request.note());

        if (saved.isAutoOrderEnabled() && saved.getAutoOrderQty() > 0 && saved.getStock() <= saved.getMinQty()) {
            saved.setStock(saved.getStock() + saved.getAutoOrderQty());
            Product autoOrdered = productDao.save(saved);
            transactionService.logTransaction(
                autoOrdered,
                TransactionType.AUTO_ORDER,
                autoOrdered.getAutoOrderQty(),
                null,
                autoOrdered.getStock(),
                "Auto order restock executed"
            );
            notificationService.createEvent(
                autoOrdered,
                NotificationType.AUTO_ORDER,
                "Auto Order Triggered",
                "Auto-order placed for " + autoOrdered.getName() + " with quantity " + autoOrdered.getAutoOrderQty()
            );
            return toDto(autoOrdered);
        }

        createStockStateNotification(saved);
        return toDto(saved);
    }

    @Transactional
    public void deleteProduct(Long productId) {
        Product product = getActiveProduct(productId);
        product.setActive(false);
        productDao.save(product);
        transactionService.logTransaction(product, TransactionType.DELETE_SERIES, 0, null, product.getStock(), "Series deleted");
    }

    private Product getActiveProduct(Long productId) {
        Product product = productDao.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found for id: " + productId));
        if (!product.isActive()) {
            throw new ResourceNotFoundException("Product is inactive for id: " + productId);
        }
        return product;
    }

    private void validateAutoOrder(Boolean autoOrderEnabled, Integer autoOrderQty) {
        if (Boolean.TRUE.equals(autoOrderEnabled) && (autoOrderQty == null || autoOrderQty <= 0)) {
            throw new BadRequestException("Auto order quantity should be greater than zero when auto-order is enabled");
        }
    }

    private void createStockStateNotification(Product product) {
        if (product.getStock() <= 0) {
            notificationService.createEvent(
                product,
                NotificationType.OUT_OF_STOCK,
                "Out of Stock",
                product.getName() + " is out of stock"
            );
        } else if (product.getStock() <= product.getMinQty()) {
            notificationService.createEvent(
                product,
                NotificationType.LOW_STOCK,
                "Low Stock Alert",
                product.getName() + " stock is low: " + product.getStock()
            );
        }
    }

    private ProductResponseDto toDto(Product product) {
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
            resolveStatus(product)
        );
    }

    private String resolveStatus(Product product) {
        if (product.getStock() <= 0) {
            return "OUT_OF_STOCK";
        }
        if (product.getStock() <= product.getMinQty()) {
            return "LOW_STOCK";
        }
        return "IN_STOCK";
    }
}
