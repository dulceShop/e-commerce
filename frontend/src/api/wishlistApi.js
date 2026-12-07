import { apiRequest } from "./http";
import { toFrontendProduct } from "./productApi";

// Favoris du client connecté, stockés côté serveur (/api/wishlist).
export async function getWishlist() {
  const products = await apiRequest("/api/wishlist");
  return products.map(toFrontendProduct);
}

export async function addToWishlist(productId) {
  return toFrontendProduct(await apiRequest(`/api/wishlist/${productId}`, { method: "POST" }));
}

export async function removeFromWishlist(productId) {
  await apiRequest(`/api/wishlist/${productId}`, { method: "DELETE" });
}
