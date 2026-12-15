package com.livora.livorabackend.dashboard.dto;

import java.util.List;

public record UserDashboardResponse(
        String userName,
        long totalBookings,
        long pendingBookings,
        long confirmedBookings,
        long completedBookings,
        long cancelledBookings,
        long totalReviews,
        List<BookingDashboardItem> recentBookings
) {}