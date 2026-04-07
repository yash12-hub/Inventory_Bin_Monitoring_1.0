package com.teama.inventory.repository;

import com.teama.inventory.model.NotificationEvent;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationEventRepository extends JpaRepository<NotificationEvent, Long> {
    long countByReadFalse();
    List<NotificationEvent> findByReadFalseOrderByCreatedAtDesc();
    List<NotificationEvent> findAllByOrderByCreatedAtDesc();
    List<NotificationEvent> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<NotificationEvent> findByReadFalseOrderByCreatedAtDesc(Pageable pageable);
}
