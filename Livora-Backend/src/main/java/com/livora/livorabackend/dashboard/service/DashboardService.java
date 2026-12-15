package com.livora.livorabackend.dashboard.service;

import com.livora.livorabackend.appliance.repository.ApplianceRepository;
import com.livora.livorabackend.booking.entity.*;
import com.livora.livorabackend.booking.repository.BookingRepository;
import com.livora.livorabackend.dashboard.dto.*;
import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.localservice.repository.LocalServiceRepository;
import com.livora.livorabackend.property.repository.PropertyRepository;
import com.livora.livorabackend.repository.UserRepository;
import com.livora.livorabackend.review.entity.*;
import com.livora.livorabackend.review.repository.ReviewRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final ApplianceRepository applianceRepository;
    private final LocalServiceRepository localServiceRepository;
    private final ReviewRepository reviewRepository;

    // USER DASHBOARD
    public UserDashboardResponse getUserDashboard(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        List<Booking> bookings = bookingRepository.findAll()
                .stream()
                .filter(b -> b.getBookedBy().getEmail().equalsIgnoreCase(email))
                .toList();

        List<Review> reviews = reviewRepository.findAll()
                .stream()
                .filter(r -> r.getReviewer().getEmail().equalsIgnoreCase(email))
                .toList();

        List<BookingDashboardItem> recentBookings = bookings.stream()
                .sorted(Comparator.comparing(
                        Booking::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(b -> new BookingDashboardItem(
                        b.getId(),
                        b.getResourceType(),
                        b.getResourceId(),
                        b.getStartDate(),
                        b.getEndDate(),
                        b.getStatus()
                ))
                .toList();

        return new UserDashboardResponse(
                user.getName(),
                bookings.size(),
                count(bookings, BookingStatus.PENDING),
                count(bookings, BookingStatus.CONFIRMED),
                count(bookings, BookingStatus.COMPLETED),
                count(bookings, BookingStatus.CANCELLED),
                reviews.size(),
                recentBookings
        );
    }

    // PROVIDER DASHBOARD
    public ProviderDashboardResponse getProviderDashboard(String email) {

        User provider = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        List<Long> propertyIds = propertyRepository.findAll()
                .stream()
                .filter(p -> p.getOwner().getEmail().equalsIgnoreCase(email))
                .map(p -> p.getId())
                .toList();

        List<Long> applianceIds = applianceRepository.findAll()
                .stream()
                .filter(a -> a.getOwner().getEmail().equalsIgnoreCase(email))
                .map(a -> a.getId())
                .toList();

        List<Long> serviceIds = localServiceRepository.findAll()
                .stream()
                .filter(s -> s.getProvider().getEmail().equalsIgnoreCase(email))
                .map(s -> s.getId())
                .toList();

        List<Booking> receivedBookings = bookingRepository.findAll()
                .stream()
                .filter(b -> isOwnedResource(
                        b.getResourceType(),
                        b.getResourceId(),
                        propertyIds,
                        applianceIds,
                        serviceIds))
                .toList();

        Set<Long> propertyIdSet = Set.copyOf(propertyIds);
        Set<Long> applianceIdSet = Set.copyOf(applianceIds);
        Set<Long> serviceIdSet = Set.copyOf(serviceIds);

        List<Review> receivedReviews = reviewRepository.findAll()
                .stream()
                .filter(r -> switch (r.getResourceType()) {
                    case PROPERTY -> propertyIdSet.contains(r.getResourceId());
                    case APPLIANCE -> applianceIdSet.contains(r.getResourceId());
                    case LOCAL_SERVICE -> serviceIdSet.contains(r.getResourceId());
                })
                .toList();

        double averageRating = receivedReviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        averageRating = Math.round(averageRating * 100.0) / 100.0;

        return new ProviderDashboardResponse(
                provider.getName(),
                propertyIds.size(),
                applianceIds.size(),
                serviceIds.size(),
                propertyIds.size() + applianceIds.size() + serviceIds.size(),
                receivedBookings.size(),
                count(receivedBookings, BookingStatus.PENDING),
                count(receivedBookings, BookingStatus.CONFIRMED),
                count(receivedBookings, BookingStatus.COMPLETED),
                count(receivedBookings, BookingStatus.REJECTED),
                receivedReviews.size(),
                averageRating
        );
    }

    private long count(List<Booking> bookings, BookingStatus status) {
        return bookings.stream()
                .filter(b -> b.getStatus() == status)
                .count();
    }

    private boolean isOwnedResource(
            BookingResourceType type,
            Long resourceId,
            List<Long> propertyIds,
            List<Long> applianceIds,
            List<Long> serviceIds) {

        return switch (type) {
            case PROPERTY -> propertyIds.contains(resourceId);
            case APPLIANCE -> applianceIds.contains(resourceId);
            case LOCAL_SERVICE -> serviceIds.contains(resourceId);
        };
    }
}