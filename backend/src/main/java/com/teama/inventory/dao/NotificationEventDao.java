package com.teama.inventory.dao;

import com.teama.inventory.model.NotificationEvent;
import com.teama.inventory.repository.NotificationEventRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
@SuppressWarnings("null")
public class NotificationEventDao {

    private final NotificationEventRepository notificationEventRepository;

    public NotificationEvent save(NotificationEvent event) {
        return notificationEventRepository.save(event);
    }

    public Optional<NotificationEvent> findById(Long id) {
        return notificationEventRepository.findById(id);
    }

    public List<NotificationEvent> allEvents() {
        return notificationEventRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<NotificationEvent> allEvents(int limit) {
        return notificationEventRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, limit));
    }

    public List<NotificationEvent> unreadEvents() {
        return notificationEventRepository.findByReadFalseOrderByCreatedAtDesc();
    }

    public List<NotificationEvent> unreadEvents(int limit) {
        return notificationEventRepository.findByReadFalseOrderByCreatedAtDesc(PageRequest.of(0, limit));
    }

    public long unreadCount() {
        return notificationEventRepository.countByReadFalse();
    }
}
