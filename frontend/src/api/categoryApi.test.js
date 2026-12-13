import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from "./categoryApi";
import { setToken } from "./http";
import { getCategories, resetCategoriesCache } from "./productApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendCategories = [
  { id: 3, name: "Sacs", description: "Sacs à main" },
  { id: 4, name: "Femme", description: null },
];

describe("categoryApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-admin");
    resetCategoriesCache();
  });
  afterEach(() => vi.unstubAllGlobals());

  test("getAdminCategories lit la liste publique et convertit les catégories", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, backendCategories));
    vi.stubGlobal("fetch", fetchMock);

    const categories = await getAdminCategories();

    expect(fetchMock.mock.calls[0][0]).toContain("/api/categories");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
    expect(categories).toEqual([
      { id: "3", name: "Sacs", description: "Sacs à main" },
      { id: "4", name: "Femme", description: "" },
    ]);
  });

  test("createCategory nettoie les champs et vide le cache des catégories", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, backendCategories))
      .mockResolvedValueOnce(jsonResponse(201, { id: 5, name: "Voyage", description: null }))
      .mockResolvedValueOnce(
        jsonResponse(200, [...backendCategories, { id: 5, name: "Voyage", description: null }]),
      );
    vi.stubGlobal("fetch", fetchMock);

    await getCategories();
    const created = await createCategory({ name: "  Voyage  ", description: "   " });
    const refreshed = await getCategories();

    const [url, options] = fetchMock.mock.calls[1];
    expect(url).toContain("/api/admin/categories");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({ name: "Voyage", description: null });
    // Un troisième appel prouve que le cache a bien été vidé.
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(refreshed).toHaveLength(3);
    expect(created).toEqual({ id: "5", name: "Voyage", description: "" });
  });

  test("updateCategory envoie une mise à jour complète", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse(200, { id: 3, name: "Maroquinerie", description: "Sacs" }));
    vi.stubGlobal("fetch", fetchMock);

    const updated = await updateCategory("3", {
      name: " Maroquinerie ",
      description: " Sacs ",
    });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/categories/3");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toEqual({
      name: "Maroquinerie",
      description: "Sacs",
    });
    expect(updated.name).toBe("Maroquinerie");
  });

  test("deleteCategory envoie DELETE sur la bonne catégorie", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(204, null));
    vi.stubGlobal("fetch", fetchMock);

    await deleteCategory("4");

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/categories/4");
    expect(options.method).toBe("DELETE");
  });
});
