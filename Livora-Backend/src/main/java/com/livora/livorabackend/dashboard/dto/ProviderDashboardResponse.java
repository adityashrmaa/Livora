package com.livora.livorabackend.dashboard.dto;

public record ProviderDashboardResponse(
        String providerName,
        long totalProperties,
        long totalAppliances,
        long totalServices,
        long totalListings,
        long receivedBookings,
        long pendingBookings,
        long confirmedBookings,
        long completedBookings,
        long rejectedBookings,
        long totalReviews,
        double averageRating
) {}