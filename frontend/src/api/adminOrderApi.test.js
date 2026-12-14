import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setToken } from "./http";
import {
  NEXT_ORDER_ACTIONS,
  ORDER_STATUS_FILTERS,
  getAdminOrders,
  updateAdminOrderStatus,
} from "./adminOrderApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendOrder = {
  id: 7,
  customerName: "Sara Alaoui",
  customerEmail: "sara@example.com",
  guest: false,
  status: "PAID",
  totalAmount: 120,
  discountAmount: 12,
  couponCode: "DULCE10",
  itemsCount: 2,
  createdAt: "2026-12-01T10:00:00",
};

describe("adminOrderApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("getAdminOrders envoie le statut et convertit les commandes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        content: [backendOrder, { ...backendOrder, id: 8, guest: true, customerName: null }],
        page: 0,
        size: 50,
        totalElements: 2,
        totalPages: 1,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getAdminOrders({ status: ORDER_STATUS_FILTERS["Payées"] });

    expect(fetchMock.mock.calls[0][0]).toContain("/api/admin/orders?");
    expect(fetchMock.mock.calls[0][0]).toContain("status=PAID");
    expect(result.total).toBe(2);
    expect(result.items[0]).toMatchObject({
      id: "7",
      customerName: "Sara Alaoui",
      status: "Payée",
      statusCode: "PAID",
      total: 120,
      couponCode: "DULCE10",
    });
    expect(result.items[1]).toMatchObject({ id: "8", guest: true, customerName: "Client" });
  });

  test("getAdminOrders n'envoie pas de statut quand on veut toutes les commandes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await getAdminOrders({ status: ORDER_STATUS_FILTERS.Toutes });

    expect(fetchMock.mock.calls[0][0]).not.toContain("status=");
  });

  test("updateAdminOrderStatus envoie le nouveau statut", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ...backendOrder, status: "PREPARING" }));
    vi.stubGlobal("fetch", fetchMock);

    const updated = await updateAdminOrderStatus("7", "PREPARING");

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/orders/7/status");
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({ status: "PREPARING" });
    expect(updated.status).toBe("En préparation");
  });

  test("les boutons suivent les étapes PAID, PREPARING puis SHIPPED", () => {
    expect(NEXT_ORDER_ACTIONS.PAID.status).toBe("PREPARING");
    expect(NEXT_ORDER_ACTIONS.PREPARING.status).toBe("SHIPPED");
    expect(NEXT_ORDER_ACTIONS.SHIPPED.status).toBe("DELIVERED");
    expect(NEXT_ORDER_ACTIONS.DELIVERED).toBeUndefined();
  });
});
