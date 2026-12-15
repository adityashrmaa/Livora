package com.livora.livorabackend.review.repository;

import com.livora.livorabackend.review.entity.Review;
import com.livora.livorabackend.review.entity.ReviewResourceType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByResourceTypeAndResourceIdOrderByCreatedAtDesc(
            ReviewResourceType resourceType,
            Long resourceId
    );

    boolean existsByReviewer_EmailAndResourceTypeAndResourceId(
            String email,
            ReviewResourceType resourceType,
            Long resourceId
    );

    long countByResourceTypeAndResourceId(
            ReviewResourceType resourceType,
            Long resourceId
    );

    @Query("""
        SELECT AVG(r.rating)
        FROM Review r
        WHERE r.resourceType = :type
        AND r.resourceId = :resourceId
    """)
    Double getAverageRating(
            @Param("type") ReviewResourceType type,
            @Param("resourceId") Long resourceId
    );
}