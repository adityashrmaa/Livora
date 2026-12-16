
package com.livora.livorabackend.notification.service;

import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.notification.dto.NotificationResponse;
import com.livora.livorabackend.notification.entity.Notification;
import com.livora.livorabackend.notification.entity.NotificationType;
import com.livora.livorabackend.notification.repository.NotificationRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;

    // Create notification
    public void createNotification(
            User recipient,
            User actor,
            NotificationType type,
            String message,
            Long bookingId) {

        Notification notification = new Notification();

        notification.setRecipient(recipient);
        notification.setActor(actor);
        notification.setType(type);
        notification.setMessage(message);
        notification.setBookingId(bookingId);
        notification.setReadStatus(false);

        notificationRepository.save(notification);
    }

    // Get all notifications
    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotifications(String email) {

        return notificationRepository
                .findByRecipient_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    // Get unread count
    @Transactional(readOnly = true)
    public long getUnreadCount(String email) {

        return notificationRepository
                .countByRecipient_EmailAndReadStatusFalse(email);
    }

    // Get unread notifications
    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadNotifications(String email) {

        return notificationRepository
                .findByRecipient_EmailAndReadStatusFalse(email)
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    // Mark one notification as read
    public NotificationResponse markAsRead(
            Long notificationId,
            String email) {

        Notification notification = findOwnedNotification(
                notificationId, email);

        notification.setReadStatus(true);

        return mapResponse(notificationRepository.save(notification));
    }

    // Mark all notifications as read
    public void markAllAsRead(String email) {

        List<Notification> notifications =
                notificationRepository
                        .findByRecipient_EmailAndReadStatusFalse(email);

        notifications.forEach(n -> n.setReadStatus(true));

        notificationRepository.saveAll(notifications);
    }

    // Delete notification
    public void deleteNotification(Long notificationId, String email) {

        Notification notification = findOwnedNotification(
                notificationId, email);

        notificationRepository.delete(notification);
    }

    private Notification findOwnedNotification(
            Long notificationId,
            String email) {

        return notificationRepository
                .findByIdAndRecipient_Email(notificationId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Notification not found"
                ));
    }

    private NotificationResponse mapResponse(Notification notification) {

        return new NotificationResponse(
                notification.getId(),
                notification.getActor() == null
                        ? null
                        : notification.getActor().getName(),
                notification.getType(),
                notification.getMessage(),
                notification.getBookingId(),
                notification.isReadStatus(),
                notification.getCreatedAt()
        );
    }
}
