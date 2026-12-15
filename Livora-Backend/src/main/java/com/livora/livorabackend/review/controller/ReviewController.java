package com.livora.livorabackend.review.controller;

import com.livora.livorabackend.review.dto.*;
import com.livora.livorabackend.review.entity.ReviewResourceType;
import com.livora.livorabackend.review.service.ReviewService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // Create a review
    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
            @Valid @RequestBody CreateReviewRequest request,
            Authentication authentication) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(
                        request, authentication.getName()));
    }

    // Get all reviews for a listing
    @GetMapping
    public ResponseEntity<List<ReviewResponse>> getReviews(
            @RequestParam ReviewResourceType type,
            @RequestParam Long resourceId) {

        return ResponseEntity.ok(
                reviewService.getReviews(type, resourceId));
    }

    // Get average rating and total reviews
    @GetMapping("/summary")
    public ResponseEntity<ReviewSummaryResponse> getSummary(
            @RequestParam ReviewResourceType type,
            @RequestParam Long resourceId) {

        return ResponseEntity.ok(
                reviewService.getSummary(type, resourceId));
    }

    // Update your review
    @PutMapping("/{reviewId}")
    public ResponseEntity<ReviewResponse> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody UpdateReviewRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                reviewService.updateReview(
                        reviewId, request, authentication.getName()));
    }

    // Delete your review
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(
            @PathVariable Long reviewId,
            Authentication authentication) {

        reviewService.deleteReview(reviewId, authentication.getName());

        return ResponseEntity.noContent().build();
    }
}