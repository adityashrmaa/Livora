package com.livora.livorabackend.dashboard.dto;

import com.livora.livorabackend.booking.entity.BookingStatus;
import com.livora.livorabackend.booking.entity.BookingResourceType;

import java.time.LocalDate;

public record BookingDashboardItem(
        Long bookingId,
        BookingResourceType resourceType,
        Long resourceId,
        LocalDate startDate,
        LocalDate endDate,
        BookingStatus status
) {}