package com.teama.inventory.dto;

public record CategoryStockDto(
    String category,
    long totalStock
) {
}
