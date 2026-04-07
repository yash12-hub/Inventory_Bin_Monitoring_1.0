package com.teama.inventory.dto;

public record BrandSummaryDto(
    Long id,
    String name,
    long totalSeries,
    long totalCategories,
    long totalStock
) {
}
