import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setToken } from "./http";
import {
  getAdminProducts,
  setProductActive,
  toFrontendAdminProduct,
} from "./adminProductApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendProduct = {
  id: 7,
  name: "Sac Alma",
  price: 300.0,
  stockQuantity: 4,
  active: false,
  categoryName: "Sacs",
  sellerName: "Atelier Sara",
  mainImageUrl: "/uploads/sac.jpg",
  createdAt: "2026-12-01T10:00:00",
};

describe("adminProductApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("toFrontendAdminProduct convertit le produit et son statut", () => {
    expect(toFrontendAdminProduct(backendProduct)).toMatchObject({
      id: "7",
      name: "Sac Alma",
      sellerName: "Atelier Sara",
      categoryName: "Sacs",
      price: 300,
      stock: 4,
      active: false,
      status: "Désactivé",
    });
  });

  test("getAdminProducts demande la liste complète avec la pagination", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        content: [backendProduct],
        page: 0,
        size: 100,
        totalElements: 1,
        totalPages: 1,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getAdminProducts({ page: 0, size: 100 });

    const url = fetchMock.mock.calls[0][0];
    expect(url).toContain("/api/admin/products?");
    expect(url).toContain("page=0");
    expect(url).toContain("size=100");
    expect(result.total).toBe(1);
    expect(result.items[0]).toMatchObject({ id: "7", status: "Désactivé" });
  });

  test("setProductActive envoie la nouvelle valeur", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { ...backendProduct, active: true }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const updated = await setProductActive("7", true);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/products/7/active");
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({ active: true });
    expect(updated.status).toBe("En ligne");
  });
});
