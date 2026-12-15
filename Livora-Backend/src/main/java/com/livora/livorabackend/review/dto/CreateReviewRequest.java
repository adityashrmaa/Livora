package com.livora.livorabackend.review.dto;

import com.livora.livorabackend.review.entity.ReviewResourceType;
import jakarta.validation.constraints.*;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateReviewRequest {

    @NotNull
    private ReviewResourceType resourceType;

    @NotNull
    @Positive
    private Long resourceId;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer rating;

    @NotBlank
    @Size(max = 1000)
    private String comment;
}