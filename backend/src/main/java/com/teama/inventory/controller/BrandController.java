package com.teama.inventory.controller;

import com.teama.inventory.dto.BrandSummaryDto;
import com.teama.inventory.dto.CreateBrandRequestDto;
import com.teama.inventory.dto.ProductResponseDto;
import com.teama.inventory.service.BrandService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/brands")
@RequiredArgsConstructor
public class BrandController {

    private final BrandService brandService;

    @GetMapping
    public List<BrandSummaryDto> listBrands() {
        return brandService.listBrands();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponseDto createBrand(@Valid @RequestBody CreateBrandRequestDto request) {
        return brandService.createBrandWithInitialProduct(request);
    }

    @DeleteMapping("/{brandId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBrand(@PathVariable Long brandId) {
        brandService.deleteBrand(brandId);
    }
}
