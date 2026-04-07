package com.teama.inventory.dto;

import java.util.List;

public record DashboardResponseDto(
    DashboardSummaryDto summary,
    List<BrandRevenueDto> revenueByBrand,
    List<CategoryStockDto> stockByCategory,
    List<TransactionResponseDto> recentTransactions,
    List<NotificationResponseDto> unreadNotifications
) {
}
