package com.livora.livorabackend.booking.repository;

import com.livora.livorabackend.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByBookedBy_EmailOrderByCreatedAtDesc(String email);

    boolean existsByBookedBy_EmailAndResourceTypeAndResourceIdAndStatus(
            String email,
            com.livora.livorabackend.booking.entity.BookingResourceType resourceType,
            Long resourceId,
            com.livora.livorabackend.booking.entity.BookingStatus status
    );
}