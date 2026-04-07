package com.teama.inventory.dto;

import com.teama.inventory.model.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionResponseDto(
    Long id,
    Long productId,
    TransactionType transactionType,
    String brandName,
    String productName,
    String categoryName,
    Integer quantity,
    BigDecimal unitPrice,
    BigDecimal revenueAmount,
    Integer resultingStock,
    String note,
    LocalDateTime createdAt
) {
}
