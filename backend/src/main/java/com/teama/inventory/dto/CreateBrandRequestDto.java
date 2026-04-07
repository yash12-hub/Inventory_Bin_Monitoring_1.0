package com.teama.inventory.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateBrandRequestDto(
    @NotBlank(message = "Brand name is required") String brandName,
    @NotNull(message = "Initial product details are required") @Valid CreateInitialProductRequestDto initialProduct
) {
}
