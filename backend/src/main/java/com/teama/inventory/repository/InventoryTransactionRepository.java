package com.teama.inventory.repository;

import com.teama.inventory.model.InventoryTransaction;
import com.teama.inventory.model.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {

    interface BrandRevenueView {
        String getBrandName();
        BigDecimal getRevenue();
    }

    List<InventoryTransaction> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<InventoryTransaction> findByTransactionTypeAndCreatedAtGreaterThanEqual(TransactionType type, LocalDateTime from);
    List<InventoryTransaction> findByTransactionTypeOrderByCreatedAtDesc(TransactionType type, Pageable pageable);
    List<InventoryTransaction> findByTransactionType(TransactionType type);

    @Query("""
        select coalesce(sum(t.revenueAmount), 0)
        from InventoryTransaction t
        where t.transactionType = com.teama.inventory.model.TransactionType.SELL
        """)
    BigDecimal totalSalesRevenue();

    @Query("""
        select t.brandName as brandName, coalesce(sum(t.revenueAmount), 0) as revenue
        from InventoryTransaction t
        where t.transactionType = com.teama.inventory.model.TransactionType.SELL
        group by t.brandName
        order by revenue desc
        """)
    List<BrandRevenueView> revenueByBrand();
}
