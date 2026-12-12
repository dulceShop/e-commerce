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

// Jeton secret des commandes passées sans compte, conservé sur l'appareil
// pour pouvoir consulter, payer ou annuler la commande plus tard.
const GUEST_TOKENS_KEY = "dulceshop_guest_tokens";

function readGuestTokens() {
  try {
    return JSON.parse(window.localStorage.getItem(GUEST_TOKENS_KEY)) || {};
  } catch {
    return {};
  }
}

function writeGuestTokens(tokens) {
  try {
    window.localStorage.setItem(GUEST_TOKENS_KEY, JSON.stringify(tokens));
  } catch {
    // stockage indisponible : le jeton reste en mémoire pour la session
  }
}

export function getGuestToken(orderId) {
  return readGuestTokens()[String(orderId)] ?? null;
}

function saveGuestToken(orderId, token) {
  if (!token) return;
  writeGuestTokens({ ...readGuestTokens(), [String(orderId)]: token });
}

function clearGuestToken(orderId) {
  const tokens = readGuestTokens();
  delete tokens[String(orderId)];
  writeGuestTokens(tokens);
}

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

// Commande vendeur (SellerOrderResponse) : articles déjà limités à la boutique.
export function toFrontendSellerOrder(order) {
  return {
    id: String(order.id),
    customerName: order.customerName || "Client",
    customerEmail: order.customerEmail || "",
    date: order.createdAt,
    statusCode: order.status,
    status: ORDER_STATUS_LABELS[order.status] ?? order.status,
    total: Number(order.totalAmount),
    items: (order.items ?? []).map((item) => ({
      productId: String(item.productId),
      name: item.productName,
      quantity: item.quantity,
      price: Number(item.unitPrice),
      subtotal: Number(item.subtotal),
    })),
  };
}

function toFrontendGuestOrder(order) {
  return {
    ...toFrontendOrder(order),
    guestToken: order.guestToken,
    discountAmount: Number(order.discountAmount ?? 0),
    couponCode: order.couponCode ?? "",
    contactName: order.contactName ?? "",
    contactEmail: order.contactEmail ?? "",
  };
}

function toFrontendPayment(payment) {
  return {
    id: payment.id,
    reference: payment.transactionReference,
    status: payment.status,
    orderStatus: payment.orderStatus,
    isSuccessful: payment.status === "SUCCESSFUL",
  };
}

// Crée la commande à partir du panier du serveur (le panier est vidé par le backend).
export async function createOrder(shippingAddress, { couponCode } = {}) {
  const body = { shippingAddress };
  if (couponCode) body.couponCode = couponCode;

  const order = await apiRequest("/api/orders", { method: "POST", body });

  return toFrontendOrder(order);
}

// Paiement simulé : aucune donnée de carte n'est envoyée.
export async function payOrder(orderId, { method = "CARD", simulateFailure = false } = {}) {
  const payment = await apiRequest(`/api/orders/${orderId}/payments`, {
    method: "POST",
    body: { method, simulateFailure },
  });

  return toFrontendPayment(payment);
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

// --- Commandes vendeur -----------------------------------------------------

export async function getMySellerOrders() {
  const orders = await apiRequest("/api/seller/orders");
  return orders.map(toFrontendSellerOrder);
}

// Fait avancer la commande d'une étape : PREPARING -> SHIPPED -> DELIVERED.
export async function updateSellerOrderStatus(orderId, status) {
  return toFrontendSellerOrder(
    await apiRequest(`/api/seller/orders/${orderId}/status`, {
      method: "PATCH",
      body: { status },
    }),
  );
}

// Conservé pour l'espace administrateur (encore en démonstration).
export async function getSellerOrders() {
  return delay(initialOrders);
}

// --- Commandes visiteur ----------------------------------------------------

export async function createGuestOrder({
  shippingAddress,
  contactName,
  contactEmail,
  items,
  couponCode,
}) {
  const body = {
    shippingAddress,
    contactName,
    contactEmail,
    items: items.map((item) => ({
      productId: Number(item.productId),
      quantity: item.quantity,
    })),
  };
  if (couponCode) body.couponCode = couponCode;

  const order = await apiRequest("/api/guest/orders", {
    method: "POST",
    auth: false,
    body,
  });

  saveGuestToken(order.id, order.guestToken);

  return toFrontendGuestOrder(order);
}

export async function getGuestOrder(orderId) {
  const token = getGuestToken(orderId);
  if (!token) throw new Error("Commande introuvable.");

  return toFrontendGuestOrder(
    await apiRequest(`/api/guest/orders/${orderId}`, {
      auth: false,
      headers: { "X-Guest-Token": token },
    }),
  );
}

export async function payGuestOrder(orderId, { method = "CARD", simulateFailure = false } = {}) {
  const token = getGuestToken(orderId);
  if (!token) throw new Error("Commande introuvable.");

  const payment = await apiRequest(`/api/guest/orders/${orderId}/payments`, {
    method: "POST",
    auth: false,
    headers: { "X-Guest-Token": token },
    body: { method, simulateFailure },
  });

  return toFrontendPayment(payment);
}

export async function cancelGuestOrder(orderId) {
  const token = getGuestToken(orderId);
  if (!token) throw new Error("Commande introuvable.");

  const order = toFrontendGuestOrder(
    await apiRequest(`/api/guest/orders/${orderId}/cancel`, {
      method: "POST",
      auth: false,
      headers: { "X-Guest-Token": token },
    }),
  );

  clearGuestToken(orderId);

  return order;
}
