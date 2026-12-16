
package com.livora.livorabackend.notification.dto;

import com.livora.livorabackend.notification.entity.NotificationType;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        String actorName,
        NotificationType type,
        String message,
        Long bookingId,
        boolean readStatus,
        LocalDateTime createdAt
) {}
