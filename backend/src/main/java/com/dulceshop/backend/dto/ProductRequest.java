package com.dulceshop.backend.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record ProductRequest(

        @NotBlank @Size(max = 200)
        String name,

        @Size(max = 2000)
        String description,

        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2)
        BigDecimal price,

        @NotNull @Min(0)
        Integer stockQuantity,

        @Min(0)
        Integer lowStockThreshold,

        Long categoryId,

        Boolean active,

        @Size(max = 200)
        String material,

        @Size(max = 20)
        List<String> colors,

        @Size(max = 20)
        List<String> sizes
) {
}