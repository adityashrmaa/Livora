
package com.livora.livorabackend.notification.repository;

import com.livora.livorabackend.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipient_EmailOrderByCreatedAtDesc(
            String email
    );

    List<Notification> findByRecipient_EmailAndReadStatusFalse(
            String email
    );

    long countByRecipient_EmailAndReadStatusFalse(
            String email
    );

    Optional<Notification> findByIdAndRecipient_Email(
            Long id,
            String email
    );
}
