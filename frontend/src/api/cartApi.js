import { apiRequest } from "./http";
import { getProductById } from "./productApi";

// Panier du client connecté, stocké côté serveur (/api/cart).
// Le backend ne renvoie ni l'image ni le stock : on les récupère avec le produit.
async function toCartItem(serverItem) {
  let product = null;

  try {
    product = await getProductById(serverItem.productId);
  } catch {
    product = null;
  }

  return {
    key: String(serverItem.id),
    quantity: serverItem.quantity,
    size: "",
    color: "",
    product: {
      id: String(serverItem.productId),
      name: serverItem.productName,
      price: Number(serverItem.unitPrice),
      image: product?.image ?? "",
      stock: product?.stock ?? 99,
    },
  };
}

async function toItems(cart) {
  return Promise.all(cart.items.map(toCartItem));
}

export async function fetchCart() {
  return toItems(await apiRequest("/api/cart"));
}

export async function addCartItem(productId, quantity = 1) {
  return toItems(
    await apiRequest("/api/cart/items", {
      method: "POST",
      body: { productId: Number(productId), quantity },
    }),
  );
}

export async function updateCartItem(itemKey, quantity) {
  return toItems(
    await apiRequest(`/api/cart/items/${itemKey}`, {
      method: "PUT",
      body: { quantity },
    }),
  );
}

export async function removeCartItem(itemKey) {
  return toItems(await apiRequest(`/api/cart/items/${itemKey}`, { method: "DELETE" }));
}

export async function clearServerCart() {
  await apiRequest("/api/cart", { method: "DELETE" });
}
