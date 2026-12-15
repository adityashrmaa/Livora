package com.livora.livorabackend.review.dto;

import com.livora.livorabackend.review.entity.ReviewResourceType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class ReviewResponse {

    private Long id;
    private String reviewerName;
    private ReviewResourceType resourceType;
    private Long resourceId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}