package com.teama.inventory.service;

import com.teama.inventory.dao.BrandDao;
import com.teama.inventory.dao.InventoryTransactionDao;
import com.teama.inventory.dao.ProductDao;
import com.teama.inventory.dto.BrandRevenueDto;
import com.teama.inventory.dto.CategoryStockDto;
import com.teama.inventory.dto.DashboardResponseDto;
import com.teama.inventory.dto.DashboardSummaryDto;
import com.teama.inventory.dto.NotificationResponseDto;
import com.teama.inventory.dto.TransactionResponseDto;
import com.teama.inventory.model.Product;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BrandDao brandDao;
    private final ProductDao productDao;
    private final InventoryTransactionDao transactionDao;
    private final TransactionService transactionService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public DashboardResponseDto dashboardOverview() {
        List<Product> products = productDao.findActiveProducts();
        long totalStock = products.stream().mapToLong(Product::getStock).sum();
        long lowStock = products.stream().filter(product -> product.getStock() > 0 && product.getStock() <= product.getMinQty()).count();
        long outOfStock = products.stream().filter(product -> product.getStock() <= 0).count();

        BigDecimal totalRevenue = transactionDao.totalRevenue();

        DashboardSummaryDto summary = new DashboardSummaryDto(
            brandDao.findActiveBrands().size(),
            products.size(),
            totalStock,
            lowStock,
            outOfStock,
            totalRevenue,
            transactionDao.count()
        );

        List<BrandRevenueDto> revenueByBrand = transactionDao.revenueByBrand().stream()
            .map(view -> new BrandRevenueDto(view.getBrandName(), view.getRevenue()))
            .toList();

        Map<String, Long> stockByCategoryMap = products.stream()
            .collect(java.util.stream.Collectors.groupingBy(Product::getCategory, java.util.stream.Collectors.summingLong(Product::getStock)));
        List<CategoryStockDto> stockByCategory = stockByCategoryMap.entrySet().stream()
            .map(entry -> new CategoryStockDto(entry.getKey(), entry.getValue()))
            .sorted((left, right) -> Long.compare(right.totalStock(), left.totalStock()))
            .toList();

        List<TransactionResponseDto> recentTransactions = transactionService.recentTransactions(null, 20);
        List<NotificationResponseDto> unreadNotifications = notificationService.getUnreadNotifications(10);

        return new DashboardResponseDto(summary, revenueByBrand, stockByCategory, recentTransactions, unreadNotifications);
    }
}
