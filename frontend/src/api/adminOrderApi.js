import { ORDER_STATUS_LABELS } from "./orderApi";
import { apiRequest } from "./http";

// Filtre affiché -> statut du backend (absent = toutes les commandes).
export const ORDER_STATUS_FILTERS = {
  Toutes: undefined,
  "En attente de paiement": "PENDING_PAYMENT",
  Payées: "PAID",
  "En préparation": "PREPARING",
  Expédiées: "SHIPPED",
  Livrées: "DELIVERED",
  Annulées: "CANCELLED",
};

// Étape suivante possible et texte du bouton (comme pour le vendeur).
export const NEXT_ORDER_ACTIONS = {
  PAID: { status: "PREPARING", label: "Préparer" },
  PREPARING: { status: "SHIPPED", label: "Expédier" },
  SHIPPED: { status: "DELIVERED", label: "Marquer livrée" },
};

// Commande du backend (AdminOrderResponse) -> ligne affichée dans l'administration.
export function toFrontendAdminOrder(order) {
  return {
    id: String(order.id),
    customerName: order.customerName || "Client",
    customerEmail: order.customerEmail || "",
    guest: Boolean(order.guest),
    statusCode: order.status,
    status: ORDER_STATUS_LABELS[order.status] ?? order.status,
    total: Number(order.totalAmount),
    discount: Number(order.discountAmount ?? 0),
    couponCode: order.couponCode ?? "",
    itemsCount: order.itemsCount ?? 0,
    date: order.createdAt,
  };
}

export async function getAdminOrders({ status, page = 0, size = 50 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (status) params.set("status", status);

  const response = await apiRequest(`/api/admin/orders?${params.toString()}`);

  return {
    items: response.content.map(toFrontendAdminOrder),
    total: response.totalElements,
  };
}

export async function updateAdminOrderStatus(id, status) {
  return toFrontendAdminOrder(
    await apiRequest(`/api/admin/orders/${id}/status`, {
      method: "PATCH",
      body: { status },
    }),
  );
}
