package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.SellerReviewResponse;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SellerReviewService {

    private static final int MAX_PAGE_SIZE = 50;

    private final ReviewRepository reviewRepository;

    @Transactional(readOnly = true)
    public PageResponse<SellerReviewResponse> findMine(String sellerEmail, int page, int size) {
        if (page < 0 || size < 1) {
            throw new BadRequestException("page must be >= 0 and size must be >= 1");
        }

        return PageResponse.from(reviewRepository
                .findByProductSellerEmail(sellerEmail, PageRequest.of(
                        page,
                        Math.min(size, MAX_PAGE_SIZE),
                        Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(SellerReviewResponse::from));
    }
}
