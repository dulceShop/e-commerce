import { apiRequest } from "./http";
import { resetCategoriesCache } from "./productApi";

// Catégorie du backend -> forme utilisée par l'administration.
export function toAdminCategory(category) {
  return {
    id: String(category.id),
    name: category.name,
    description: category.description ?? "",
  };
}

// La liste publique suffit à l'administration : elle contient id, nom et description.
export async function getAdminCategories() {
  const categories = await apiRequest("/api/categories", { auth: false });
  return categories.map(toAdminCategory);
}

// Le backend refuse les champs vides : on nettoie avant l'envoi.
function categoryBody({ name, description }) {
  const trimmedName = String(name ?? "").trim();
  const trimmedDescription = String(description ?? "").trim();

  return {
    name: trimmedName,
    description: trimmedDescription || null,
  };
}

export async function createCategory(payload) {
  const created = await apiRequest("/api/admin/categories", {
    method: "POST",
    body: categoryBody(payload),
  });

  // Le catalogue public garde les catégories en mémoire : on le vide.
  resetCategoriesCache();
  return toAdminCategory(created);
}

export async function updateCategory(id, payload) {
  const updated = await apiRequest(`/api/admin/categories/${id}`, {
    method: "PUT",
    body: categoryBody(payload),
  });

  resetCategoriesCache();
  return toAdminCategory(updated);
}

export async function deleteCategory(id) {
  await apiRequest(`/api/admin/categories/${id}`, { method: "DELETE" });
  resetCategoriesCache();
}
