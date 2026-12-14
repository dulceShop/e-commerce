import { apiRequest } from "./http";

// Code promotionnel du backend -> ligne affichée dans l'administration.
export function toFrontendCoupon(coupon) {
  return {
    id: String(coupon.id),
    code: coupon.code,
    discountPercent: coupon.discountPercent,
    active: Boolean(coupon.active),
    status: coupon.active ? "Actif" : "Inactif",
    expiresAt: coupon.expiresAt,
    createdAt: coupon.createdAt,
  };
}

export async function getAdminCoupons() {
  const coupons = await apiRequest("/api/admin/coupons");
  return coupons.map(toFrontendCoupon);
}

// Le backend normalise le code en majuscules ; on nettoie les champs vides.
function couponBody({ code, discountPercent, expiresAt, active }) {
  return {
    code: String(code ?? "").trim(),
    discountPercent: Number(discountPercent),
    expiresAt: expiresAt || null,
    active: active ?? true,
  };
}

export async function createAdminCoupon(payload) {
  return toFrontendCoupon(
    await apiRequest("/api/admin/coupons", {
      method: "POST",
      body: couponBody(payload),
    }),
  );
}

export async function updateAdminCoupon(id, payload) {
  return toFrontendCoupon(
    await apiRequest(`/api/admin/coupons/${id}`, {
      method: "PUT",
      body: couponBody(payload),
    }),
  );
}

export async function setCouponActive(id, active) {
  return toFrontendCoupon(
    await apiRequest(`/api/admin/coupons/${id}/active`, {
      method: "PATCH",
      body: { active },
    }),
  );
}
