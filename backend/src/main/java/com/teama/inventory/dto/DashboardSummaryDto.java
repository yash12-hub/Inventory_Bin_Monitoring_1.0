package com.teama.inventory.dto;

import java.math.BigDecimal;

public record DashboardSummaryDto(
    long totalBrands,
    long totalSeries,
    long totalStock,
    long lowStockSeries,
    long outOfStockSeries,
    BigDecimal totalRevenue,
    long totalTransactions
) {
}
