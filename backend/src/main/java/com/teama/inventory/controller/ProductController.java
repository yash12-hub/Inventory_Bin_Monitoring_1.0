package com.teama.inventory.controller;

import com.teama.inventory.dto.AddStockRequestDto;
import com.teama.inventory.dto.CreateProductRequestDto;
import com.teama.inventory.dto.ProductResponseDto;
import com.teama.inventory.dto.SellStockRequestDto;
import com.teama.inventory.dto.UpdateProductRequestDto;
import com.teama.inventory.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public List<ProductResponseDto> listProducts(
        @RequestParam(required = false) Long brandId,
        @RequestParam(required = false) String search
    ) {
        return productService.listProducts(brandId, search);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponseDto createProduct(@Valid @RequestBody CreateProductRequestDto request) {
        return productService.createProduct(request);
    }

    @PutMapping("/{productId}")
    public ProductResponseDto updateProduct(@PathVariable Long productId, @Valid @RequestBody UpdateProductRequestDto request) {
        return productService.updateProduct(productId, request);
    }

    @PostMapping("/add-stock")
    public ProductResponseDto addStock(@Valid @RequestBody AddStockRequestDto request) {
        return productService.addStock(request);
    }

    @PostMapping("/sell")
    public ProductResponseDto sellStock(@Valid @RequestBody SellStockRequestDto request) {
        return productService.sellStock(request);
    }

    @PostMapping("/move-out")
    public ProductResponseDto moveOutStock(@Valid @RequestBody SellStockRequestDto request) {
        return productService.moveOutStock(request);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Long productId) {
        productService.deleteProduct(productId);
    }
}
