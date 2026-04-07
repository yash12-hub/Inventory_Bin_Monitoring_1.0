package com.teama.inventory.service;

import com.teama.inventory.dao.InventoryTransactionDao;
import com.teama.inventory.dto.TransactionResponseDto;
import com.teama.inventory.model.InventoryTransaction;
import com.teama.inventory.model.Product;
import com.teama.inventory.model.TransactionType;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private static final int DEFAULT_LIMIT = 100;
    private static final int MAX_LIMIT = 200;

    private final InventoryTransactionDao transactionDao;

    @Transactional(readOnly = true)
    public List<TransactionResponseDto> recentTransactions(TransactionType type, Integer limit) {
        int pageSize = (limit == null || limit <= 0) ? DEFAULT_LIMIT : Math.min(limit, MAX_LIMIT);
        List<InventoryTransaction> transactions = type == null
            ? transactionDao.recentTransactions(pageSize)
            : transactionDao.recentByType(type, pageSize);
        return transactions.stream().map(this::toDto).toList();
    }

    @Transactional
    public void logTransaction(
        Product product,
        TransactionType type,
        int quantity,
        BigDecimal revenue,
        Integer resultingStock,
        String note
    ) {
        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setProduct(product);
        transaction.setTransactionType(type);
        transaction.setBrandName(product.getBrand().getName());
        transaction.setProductName(product.getName());
        transaction.setCategoryName(product.getCategory());
        transaction.setQuantity(quantity);
        transaction.setUnitPrice(product.getPrice());
        transaction.setRevenueAmount(revenue);
        transaction.setResultingStock(resultingStock);
        transaction.setNote(note);
        transactionDao.save(transaction);
    }

    @Transactional
    public void logBrandTransaction(String brandName, String productName, String category, TransactionType type, String note) {
        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setTransactionType(type);
        transaction.setBrandName(brandName);
        transaction.setProductName(productName);
        transaction.setCategoryName(category);
        transaction.setQuantity(0);
        transaction.setUnitPrice(null);
        transaction.setRevenueAmount(null);
        transaction.setResultingStock(null);
        transaction.setNote(note);
        transactionDao.save(transaction);
    }

    private TransactionResponseDto toDto(InventoryTransaction transaction) {
        return new TransactionResponseDto(
            transaction.getId(),
            transaction.getProduct() != null ? transaction.getProduct().getId() : null,
            transaction.getTransactionType(),
            transaction.getBrandName(),
            transaction.getProductName(),
            transaction.getCategoryName(),
            transaction.getQuantity(),
            transaction.getUnitPrice(),
            transaction.getRevenueAmount(),
            transaction.getResultingStock(),
            transaction.getNote(),
            transaction.getCreatedAt()
        );
    }
}
