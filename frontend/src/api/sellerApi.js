import { apiRequest } from "./http";

// Profil de la boutique du vendeur connecté.
export function getMySellerProfile() {
  return apiRequest("/api/seller/profile");
}

export function updateMySellerProfile({ shopName, shopDescription }) {
  return apiRequest("/api/seller/profile", {
    method: "PUT",
    body: { shopName: shopName.trim(), shopDescription: (shopDescription || "").trim() },
  });
}
