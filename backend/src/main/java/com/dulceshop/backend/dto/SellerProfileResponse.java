package com.dulceshop.backend.dto;
import lombok.AllArgsConstructor;
import lombok.Getter;
@Getter
@AllArgsConstructor 
public class SellerProfileResponse {
    private Long id;
    private Long userId;
    private String userFirstName;
    private String userLastName;
    private String userEmail;
    private String shopName;
    private String shopDescription;
    private boolean approved;
}
