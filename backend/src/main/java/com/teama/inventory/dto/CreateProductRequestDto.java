package com.teama.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CreateProductRequestDto(
    @NotNull(message = "Brand id is required") Long brandId,
    @NotBlank(message = "Product/series name is required") String name,
    @NotBlank(message = "Category is required") String category,
    @NotNull(message = "Stock is required") @Min(value = 0, message = "Stock cannot be negative") Integer stock,
    @NotNull(message = "Minimum quantity is required") @Min(value = 0, message = "Minimum quantity cannot be negative") Integer minQty,
    @NotNull(message = "Price is required") @DecimalMin(value = "0.01", message = "Price must be greater than 0") BigDecimal price,
    @NotNull(message = "Auto order flag is required") Boolean autoOrderEnabled,
    @NotNull(message = "Auto order quantity is required") @Min(value = 0, message = "Auto order quantity cannot be negative") Integer autoOrderQty
) {
}
