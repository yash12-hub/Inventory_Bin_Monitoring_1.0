package com.teama.inventory.dto;

import java.math.BigDecimal;

public record BrandRevenueDto(
    String brandName,
    BigDecimal revenue
) {
}
