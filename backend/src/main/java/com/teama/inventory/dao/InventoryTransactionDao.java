package com.teama.inventory.dao;

import com.teama.inventory.model.InventoryTransaction;
import com.teama.inventory.model.TransactionType;
import com.teama.inventory.repository.InventoryTransactionRepository;
import com.teama.inventory.repository.InventoryTransactionRepository.BrandRevenueView;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
@SuppressWarnings("null")
public class InventoryTransactionDao {

    private final InventoryTransactionRepository transactionRepository;

    public InventoryTransaction save(InventoryTransaction transaction) {
        return transactionRepository.save(transaction);
    }

    public List<InventoryTransaction> recentTransactions(int limit) {
        return transactionRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, limit));
    }

    public List<InventoryTransaction> recentByType(TransactionType type, int limit) {
        return transactionRepository.findByTransactionTypeOrderByCreatedAtDesc(type, PageRequest.of(0, limit));
    }

    public List<InventoryTransaction> salesSince(LocalDateTime from) {
        return transactionRepository.findByTransactionTypeAndCreatedAtGreaterThanEqual(TransactionType.SELL, from);
    }

    public BigDecimal totalRevenue() {
        return transactionRepository.totalSalesRevenue();
    }

    public List<BrandRevenueView> revenueByBrand() {
        return transactionRepository.revenueByBrand();
    }

    public long count() {
        return transactionRepository.count();
    }
}
