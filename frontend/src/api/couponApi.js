import { apiRequest } from "./http";

// Vérifie un code promotionnel auprès du backend (ouvert aux visiteurs).
export async function validateCoupon(code) {
  return apiRequest("/api/coupons/validate", {
    method: "POST",
    auth: false,
    body: { code: code.trim() },
  });
}
