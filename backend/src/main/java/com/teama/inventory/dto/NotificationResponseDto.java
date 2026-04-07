package com.teama.inventory.dto;

import com.teama.inventory.model.NotificationType;
import java.time.LocalDateTime;

public record NotificationResponseDto(
    Long id,
    Long productId,
    NotificationType notificationType,
    String title,
    String detail,
    boolean read,
    LocalDateTime createdAt
) {
}
