package com.livora.livorabackend.review.service;

import com.livora.livorabackend.appliance.repository.ApplianceRepository;
import com.livora.livorabackend.booking.entity.Booking;
import com.livora.livorabackend.booking.entity.BookingStatus;
import com.livora.livorabackend.booking.repository.BookingRepository;
import com.livora.livorabackend.entity.User;
import com.livora.livorabackend.property.repository.PropertyRepository;
import com.livora.livorabackend.localservice.repository.LocalServiceRepository;
import com.livora.livorabackend.repository.UserRepository;
import com.livora.livorabackend.review.dto.*;
import com.livora.livorabackend.review.entity.*;
import com.livora.livorabackend.review.repository.ReviewRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final ApplianceRepository applianceRepository;
    private final LocalServiceRepository localServiceRepository;

    public ReviewResponse createReview(CreateReviewRequest request, String email) {

        User reviewer = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        User owner = getResourceOwner(
                request.getResourceType(), request.getResourceId());

        if (owner.getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot review your own listing");
        }

        boolean completedBooking =
                bookingRepository.existsByBookedBy_EmailAndResourceTypeAndResourceIdAndStatus(
                        email,
                        com.livora.livorabackend.booking.entity.BookingResourceType
                                .valueOf(request.getResourceType().name()),
                        request.getResourceId(),
                        BookingStatus.COMPLETED
                );

        if (!completedBooking) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can review only after completing a booking");
        }

        if (reviewRepository.existsByReviewer_EmailAndResourceTypeAndResourceId(
                email, request.getResourceType(), request.getResourceId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already reviewed this listing");
        }

        Review review = new Review();
        review.setReviewer(reviewer);
        review.setResourceType(request.getResourceType());
        review.setResourceId(request.getResourceId());
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapResponse(reviewRepository.save(review));
    }

    public List<ReviewResponse> getReviews(
            ReviewResourceType type, Long resourceId) {

        return reviewRepository
                .findByResourceTypeAndResourceIdOrderByCreatedAtDesc(type, resourceId)
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    public ReviewSummaryResponse getSummary(
            ReviewResourceType type, Long resourceId) {

        Double average = reviewRepository.getAverageRating(type, resourceId);
        Long count = reviewRepository.countByResourceTypeAndResourceId(type, resourceId);

        return new ReviewSummaryResponse(
                average == null ? 0.0 : Math.round(average * 100.0) / 100.0,
                count
        );
    }

    public ReviewResponse updateReview(
            Long reviewId, UpdateReviewRequest request, String email) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Review not found"));

        if (!review.getReviewer().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You can update only your own review");
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return mapResponse(reviewRepository.save(review));
    }

    public void deleteReview(Long reviewId, String email) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Review not found"));

        if (!review.getReviewer().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "You can delete only your own review");
        }

        reviewRepository.delete(review);
    }

    private User getResourceOwner(ReviewResourceType type, Long resourceId) {

        return switch (type) {

            case PROPERTY -> propertyRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Property not found"))
                    .getOwner();

            case APPLIANCE -> applianceRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Appliance not found"))
                    .getOwner();

            case LOCAL_SERVICE -> localServiceRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Service not found"))
                    .getProvider();
        };
    }

    private ReviewResponse mapResponse(Review review) {

        return new ReviewResponse(
                review.getId(),
                review.getReviewer().getName(),
                review.getResourceType(),
                review.getResourceId(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}