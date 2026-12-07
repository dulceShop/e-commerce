import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setToken } from "./http";
import { addToWishlist, getWishlist, removeFromWishlist } from "./wishlistApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendProduct = {
  id: 7,
  name: "Robe bleue",
  description: "",
  price: 300,
  stockQuantity: 25,
  categoryName: "Robes",
  mainImageUrl: "https://cdn.example/1.webp",
};

describe("wishlistApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-123");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("getWishlist convertit les produits du backend", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, [backendProduct]));
    vi.stubGlobal("fetch", fetchMock);

    const products = await getWishlist();

    expect(products[0]).toMatchObject({ id: "7", name: "Robe bleue", stock: 25 });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer jwt-123");
  });

  test("ajout et retrait utilisent POST et DELETE sur l'identifiant du produit", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(201, backendProduct))
      .mockResolvedValueOnce(jsonResponse(204, null));
    vi.stubGlobal("fetch", fetchMock);

    await addToWishlist("7");
    await removeFromWishlist("7");

    expect(fetchMock.mock.calls.map(([url, options]) => `${options.method} ${url.replace(/^.*\/api/, "/api")}`)).toEqual([
      "POST /api/wishlist/7",
      "DELETE /api/wishlist/7",
    ]);
  });
});
