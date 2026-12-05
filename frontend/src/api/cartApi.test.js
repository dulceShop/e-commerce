import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { addCartItem, fetchCart } from "./cartApi";
import { setToken } from "./http";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const serverCart = {
  items: [{ id: 12, productId: 7, productName: "Robe bleue", unitPrice: 300, quantity: 2, subtotal: 600 }],
  totalItems: 2,
  total: 600,
};

const serverProduct = {
  id: 7,
  name: "Robe bleue",
  description: "",
  price: 300,
  stockQuantity: 25,
  categoryName: "Robes",
  mainImageUrl: "https://cdn.example/1.webp",
};

describe("cartApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-123");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("fetchCart ajoute l'image et le stock du produit à chaque article", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, serverCart))
      .mockResolvedValueOnce(jsonResponse(200, serverProduct));
    vi.stubGlobal("fetch", fetchMock);

    const [item] = await fetchCart();

    expect(item.key).toBe("12");
    expect(item.quantity).toBe(2);
    expect(item.product).toMatchObject({ id: "7", price: 300, stock: 25, image: "https://cdn.example/1.webp" });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer jwt-123");
  });

  test("fetchCart garde l'article même si le produit n'est plus chargeable", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(jsonResponse(200, serverCart))
        .mockResolvedValueOnce(jsonResponse(404, { message: "not found" })),
    );

    const [item] = await fetchCart();

    expect(item.product.name).toBe("Robe bleue");
    expect(item.product.image).toBe("");
  });

  test("addCartItem envoie productId et quantité, et renvoie l'erreur du backend", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse(400, { message: "Insufficient stock" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(addCartItem("7", 3)).rejects.toThrow("Insufficient stock");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ productId: 7, quantity: 3 });
  });
});
