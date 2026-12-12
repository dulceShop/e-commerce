import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  cancelOrder,
  createOrder,
  getMyOrders,
  payOrder,
  toFrontendOrder,
  updateSellerOrderStatus,
} from "./orderApi";
import { setToken } from "./http";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendOrder = {
  id: 12,
  status: "PENDING_PAYMENT",
  totalAmount: 600,
  shippingAddress: "Sara Alaoui, 1 rue X, 60000 Oujda, Maroc",
  createdAt: "2026-12-06T10:00:00",
  items: [{ productId: 7, productName: "Robe bleue", unitPrice: 300, quantity: 2, subtotal: 600 }],
};

describe("orderApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-123");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("toFrontendOrder traduit le statut et indique les actions possibles", () => {
    const order = toFrontendOrder(backendOrder);

    expect(order.id).toBe("12");
    expect(order.status).toBe("En attente de paiement");
    expect(order.canPay).toBe(true);
    expect(order.canCancel).toBe(true);
    expect(order.items[0]).toMatchObject({ name: "Robe bleue", quantity: 2, price: 300 });

    const shipped = toFrontendOrder({ ...backendOrder, status: "SHIPPED" });
    expect(shipped.canCancel).toBe(false);
    expect(shipped.canPay).toBe(false);
  });

  test("createOrder envoie l'adresse de livraison", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(201, backendOrder));
    vi.stubGlobal("fetch", fetchMock);

    await createOrder("Sara Alaoui, 1 rue X, 60000 Oujda, Maroc");

    expect(fetchMock.mock.calls[0][0]).toContain("/api/orders");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      shippingAddress: "Sara Alaoui, 1 rue X, 60000 Oujda, Maroc",
    });
  });

  test("payOrder : paiement réussi, puis paiement refusé", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(201, { id: 1, status: "SUCCESSFUL", orderStatus: "PAID" }))
      .mockResolvedValueOnce(jsonResponse(201, { id: 2, status: "FAILED", orderStatus: "PENDING_PAYMENT" }));
    vi.stubGlobal("fetch", fetchMock);

    const success = await payOrder(12, { method: "CARD" });
    const failure = await payOrder(12, { method: "PAYPAL", simulateFailure: true });

    expect(success.isSuccessful).toBe(true);
    expect(failure.isSuccessful).toBe(false);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ method: "PAYPAL", simulateFailure: true });
  });

  test("cancelOrder renvoie la commande annulée", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { ...backendOrder, status: "CANCELLED" })));

    const order = await cancelOrder(12);

    expect(order.status).toBe("Annulée");
    expect(order.canCancel).toBe(false);
  });

  test("getMyOrders charge le détail de chaque commande", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { content: [{ id: 12 }], page: 0, size: 20, totalElements: 1, totalPages: 1 }))
      .mockResolvedValueOnce(jsonResponse(200, backendOrder));
    vi.stubGlobal("fetch", fetchMock);

    const orders = await getMyOrders();

    expect(orders).toHaveLength(1);
    expect(orders[0].items).toHaveLength(1);
  });

  test("updateSellerOrderStatus envoie la nouvelle étape au backend", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        ...backendOrder,
        status: "PREPARING",
        customerName: "Sara Alaoui",
        customerEmail: "sara@example.com",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const order = await updateSellerOrderStatus("12", "PREPARING");

    expect(fetchMock.mock.calls[0][0]).toContain("/api/seller/orders/12/status");
    expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ status: "PREPARING" });
    expect(order.statusCode).toBe("PREPARING");
    expect(order.status).toBe("En préparation");
  });
});
