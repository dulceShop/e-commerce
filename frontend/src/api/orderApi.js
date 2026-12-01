import initialOrders from "../data/orders.json";
import { createId, delay, readStorage, writeStorage } from "./mockApi";

const LOCAL_ORDERS_KEY = "dulceshop_orders";

function getAllOrders() {
  return [...readStorage(LOCAL_ORDERS_KEY, []), ...initialOrders];
}

export async function getOrdersForUser(userId) {
  return delay(getAllOrders().filter((order) => order.userId === userId));
}

export async function getSellerOrders() {
  return delay(getAllOrders());
}

export async function createOrder({ user, cartItems, total }) {
  const order = {
    id: `EL-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
    userId: user?.id || "guest",
    customerName: user ? `${user.firstName} ${user.lastName}` : "Client invité",
    date: new Date().toISOString().slice(0, 10),
    status: "En attente",
    total,
    items: cartItems.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
    })),
  };

  const localOrders = readStorage(LOCAL_ORDERS_KEY, []);
  writeStorage(LOCAL_ORDERS_KEY, [order, ...localOrders]);

  return delay(order);
}