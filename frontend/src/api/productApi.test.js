import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getProductById, getProducts, resetCategoriesCache, slugify, toFrontendProduct } from "./productApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendProduct = {
  id: 7,
  name: "Robe bleue",
  description: "Robe bleue élégante",
  price: 300.0,
  stockQuantity: 25,
  inStock: true,
  categoryId: 2,
  categoryName: "Hauts et chemises",
  sellerName: "Boutique",
  mainImageUrl: "https://cdn.example/1.webp",
  createdAt: "2026-12-05T10:00:00",
};

const categories = [
  { id: 1, name: "Robes", description: "" },
  { id: 2, name: "Hauts et chemises", description: "" },
];

describe("productApi", () => {
  beforeEach(() => resetCategoriesCache());
  afterEach(() => vi.unstubAllGlobals());

  test("slugify retire les accents et les espaces", () => {
    expect(slugify("Hauts et chemises")).toBe("hauts-et-chemises");
    expect(slugify("Accessoires bébé")).toBe("accessoires-bebe");
  });

  test("toFrontendProduct convertit les champs du backend", () => {
    const product = toFrontendProduct(backendProduct);

    expect(product.id).toBe("7");
    expect(product.stock).toBe(25);
    expect(product.image).toBe("https://cdn.example/1.webp");
    expect(product.categories).toEqual(["hauts-et-chemises"]);
    expect(product.reference).toBe("DS-0007");
    expect(product.colors).toEqual([]);
  });

  test("getProducts : catégorie, tri et pagination envoyés au backend", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, categories))
      .mockResolvedValueOnce(
        jsonResponse(200, { content: [backendProduct], page: 0, size: 8, totalElements: 20, totalPages: 3 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getProducts({ category: "hauts-et-chemises", sort: "price-asc", page: 1 });
    const url = fetchMock.mock.calls[1][0];

    expect(url).toContain("categoryId=2");
    expect(url).toContain("sort=price%2Casc");
    expect(url).toContain("page=0");
    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(20);
    expect(result.hasMore).toBe(true);
  });

  test("getProducts : catégorie inconnue = aucun résultat", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, categories)));

    const result = await getProducts({ category: "voyage" });

    expect(result.items).toEqual([]);
    expect(result.hasMore).toBe(false);
  });

  test("getProductById : message clair si le produit n'existe pas (404)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(404, { message: "not found" })));

    await expect(getProductById(999)).rejects.toThrow("Produit introuvable.");
  });
});
