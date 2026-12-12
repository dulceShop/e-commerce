import { apiRequest } from "./http";

const ROLE_LABELS = {
  CUSTOMER: "Client",
  SELLER: "Vendeur",
  ADMIN: "Administrateur",
};

// Libellé affiché -> valeur attendue par le backend (absente = tous les rôles).
export const ROLE_FILTERS = {
  Tous: undefined,
  Client: "CUSTOMER",
  Vendeur: "SELLER",
  Administrateur: "ADMIN",
};

// Compte du backend (AdminUserResponse) -> ligne affichée dans l'administration.
export function toFrontendAdminUser(user) {
  return {
    id: String(user.id),
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email,
    email: user.email,
    roleCode: user.role,
    role: ROLE_LABELS[user.role] ?? user.role,
    active: Boolean(user.active),
    status: user.active ? "Actif" : "Suspendu",
    createdAt: user.createdAt,
  };
}

export async function getAdminUsers({ role, q = "", page = 0, size = 50 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (role) params.set("role", role);
  if (q.trim()) params.set("q", q.trim());

  const response = await apiRequest(`/api/admin/users?${params.toString()}`);

  return {
    items: response.content.map(toFrontendAdminUser),
    total: response.totalElements,
  };
}

// Suspend (active = false) ou réactive (active = true) un compte.
export async function setUserActive(id, active) {
  return toFrontendAdminUser(
    await apiRequest(`/api/admin/users/${id}/active`, {
      method: "PATCH",
      body: { active },
    }),
  );
}
