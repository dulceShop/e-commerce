package com.dulceshop.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProductImageRequest(

        @NotBlank @Size(max = 500)
        @Pattern(
                regexp = "^(https?://.+|/uploads/.+)$",
                message = "must be an http(s) URL or an uploaded image path"
        )
        String url,

        Boolean main
) {
}
