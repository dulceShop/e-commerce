import { apiRequest, mediaUrl } from "./http";
import { resetCategoriesCache } from "./productApi";

// Produit du backend (ProductResponse) -> ligne affichée dans l'administration.
export function toFrontendAdminProduct(product) {
  return {
    id: String(product.id),
    name: product.name,
    sellerName: product.sellerName || "—",
    categoryName: product.categoryName || "—",
    price: Number(product.price),
    stock: product.stockQuantity,
    active: Boolean(product.active),
    status: product.active ? "En ligne" : "Désactivé",
    image: mediaUrl(product.mainImageUrl || ""),
    createdAt: product.createdAt,
  };
}

// Liste complète (produits actifs et désactivés), tous vendeurs confondus.
export async function getAdminProducts({ page = 0, size = 50 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  const response = await apiRequest(`/api/admin/products?${params.toString()}`);

  return {
    items: response.content.map(toFrontendAdminProduct),
    total: response.totalElements,
  };
}

// Désactive (active = false) ou remet en ligne (active = true) un produit.
export async function setProductActive(id, active) {
  const updated = await apiRequest(`/api/admin/products/${id}/active`, {
    method: "PATCH",
    body: { active },
  });

  // Le catalogue public met les catégories en cache : on le vide par prudence.
  resetCategoriesCache();
  return toFrontendAdminProduct(updated);
}
