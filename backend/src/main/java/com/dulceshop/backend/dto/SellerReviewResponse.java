package com.dulceshop.backend.dto;

import com.dulceshop.backend.entity.Review;

import java.time.LocalDateTime;

public record SellerReviewResponse(
        Long id,
        Long productId,
        String productName,
        String authorName,
        int rating,
        String comment,
        boolean approved,
        LocalDateTime createdAt
) {

    public static SellerReviewResponse from(Review review) {
        String first = review.getAuthor().getFirstName();
        String last = review.getAuthor().getLastName();
        String author = ((first == null ? "" : first) + " " + (last == null ? "" : last)).trim();

        return new SellerReviewResponse(
                review.getId(),
                review.getProduct().getId(),
                review.getProduct().getName(),
                author.isEmpty() ? review.getAuthor().getEmail() : author,
                review.getRating(),
                review.getComment(),
                review.isApproved(),
                review.getCreatedAt()
        );
    }
}
