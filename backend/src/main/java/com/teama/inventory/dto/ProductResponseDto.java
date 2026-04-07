package com.teama.inventory.dto;

import java.math.BigDecimal;

public record ProductResponseDto(
    Long id,
    Long brandId,
    String brandName,
    String name,
    String category,
    Integer stock,
    Integer minQty,
    BigDecimal price,
    boolean autoOrderEnabled,
    Integer autoOrderQty,
    String status
) {
}
