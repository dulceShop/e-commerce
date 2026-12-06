import initialOrders from "../data/orders.json";
import { apiRequest } from "./http";
import { delay } from "./mockApi";

// Statuts du backend -> libellés affichés au client.
export const ORDER_STATUS_LABELS = {
  PENDING_PAYMENT: "En attente de paiement",
  PAID: "Payée",
  PREPARING: "En préparation",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

const CANCELLABLE_STATUSES = ["PENDING_PAYMENT", "PAID"];

// Commande du backend (OrderResponse) -> commande utilisée par l'interface.
export function toFrontendOrder(order) {
  return {
    id: String(order.id),
    date: order.createdAt,
    statusCode: order.status,
    status: ORDER_STATUS_LABELS[order.status] ?? order.status,
    total: Number(order.totalAmount),
    shippingAddress: order.shippingAddress ?? "",
    canCancel: CANCELLABLE_STATUSES.includes(order.status),
    canPay: order.status === "PENDING_PAYMENT",
    items: (order.items ?? []).map((item) => ({
      productId: String(item.productId),
      name: item.productName,
      quantity: item.quantity,
      price: Number(item.unitPrice),
    })),
  };
}

// Crée la commande à partir du panier du serveur (le panier est vidé par le backend).
export async function createOrder(shippingAddress) {
  const order = await apiRequest("/api/orders", {
    method: "POST",
    body: { shippingAddress },
  });

  return toFrontendOrder(order);
}

// Paiement simulé : aucune donnée de carte n'est envoyée.
export async function payOrder(orderId, { method = "CARD", simulateFailure = false } = {}) {
  const payment = await apiRequest(`/api/orders/${orderId}/payments`, {
    method: "POST",
    body: { method, simulateFailure },
  });

  return {
    id: payment.id,
    reference: payment.transactionReference,
    status: payment.status,
    orderStatus: payment.orderStatus,
    isSuccessful: payment.status === "SUCCESSFUL",
  };
}

export async function cancelOrder(orderId) {
  return toFrontendOrder(await apiRequest(`/api/orders/${orderId}/cancel`, { method: "POST" }));
}

// Commandes du client connecté : la liste ne contient pas les articles, on charge chaque détail.
export async function getMyOrders() {
  const page = await apiRequest("/api/orders?size=20");
  const orders = await Promise.all(page.content.map((order) => apiRequest(`/api/orders/${order.id}`)));

  return orders.map(toFrontendOrder);
}

// TODO (espaces vendeur et administrateur) : encore une maquette.
export async function getSellerOrders() {
  return delay(initialOrders);
}
