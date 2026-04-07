package com.teama.inventory.service;

import com.teama.inventory.dao.NotificationEventDao;
import com.teama.inventory.dto.NotificationResponseDto;
import com.teama.inventory.exception.ResourceNotFoundException;
import com.teama.inventory.model.NotificationEvent;
import com.teama.inventory.model.NotificationType;
import com.teama.inventory.model.Product;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private static final int DEFAULT_LIMIT = 10;
    private static final int MAX_LIMIT = 20;

    private final NotificationEventDao notificationEventDao;

    @Transactional(readOnly = true)
    public List<NotificationResponseDto> getNotifications(boolean unreadOnly, Integer limit) {
        int pageSize = (limit == null || limit <= 0) ? DEFAULT_LIMIT : Math.min(limit, MAX_LIMIT);
        List<NotificationEvent> events = unreadOnly
            ? notificationEventDao.unreadEvents(pageSize)
            : notificationEventDao.allEvents(pageSize);
        return events.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationResponseDto> getUnreadNotifications(int limit) {
        int pageSize = limit <= 0 ? DEFAULT_LIMIT : Math.min(limit, MAX_LIMIT);
        return notificationEventDao.unreadEvents(pageSize).stream().map(this::toDto).toList();
    }

    @Transactional
    public NotificationResponseDto markAsRead(Long notificationId) {
        NotificationEvent event = notificationEventDao.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found for id: " + notificationId));
        event.setRead(true);
        return toDto(notificationEventDao.save(event));
    }

    @Transactional
    public void markAllAsRead() {
        List<NotificationEvent> unreadEvents = notificationEventDao.unreadEvents();
        unreadEvents.forEach(event -> {
            event.setRead(true);
            notificationEventDao.save(event);
        });
    }

    @Transactional
    public void createEvent(Product product, NotificationType type, String title, String detail) {
        NotificationEvent event = new NotificationEvent();
        event.setProduct(product);
        event.setNotificationType(type);
        event.setTitle(title);
        event.setDetail(detail);
        event.setRead(false);
        notificationEventDao.save(event);
    }

    private NotificationResponseDto toDto(NotificationEvent event) {
        return new NotificationResponseDto(
            event.getId(),
            event.getProduct() != null ? event.getProduct().getId() : null,
            event.getNotificationType(),
            event.getTitle(),
            event.getDetail(),
            event.isRead(),
            event.getCreatedAt()
        );
    }
}
