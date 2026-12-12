import { ApiError, apiRequest } from "./http";

// Demande de boutique du compte connecté (null si aucune demande).
export async function getMySellerRequest() {
  try {
    return await apiRequest("/api/seller-profiles/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

// Demandes de boutique visibles uniquement par l'administrateur.
export function getSellerRequests() {
  return apiRequest("/api/seller-profiles");
}

export function approveSellerRequest(id) {
  return apiRequest(`/api/seller-profiles/${id}/approve`, { method: "PATCH" });
}

export function rejectSellerRequest(id) {
  return apiRequest(`/api/seller-profiles/${id}`, { method: "DELETE" });
}
