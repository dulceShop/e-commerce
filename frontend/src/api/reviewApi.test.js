import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setToken } from "./http";
import {
  averageRating,
  createReview,
  getAdminReviews,
  getMySellerReviews,
  getProductReviews,
  setReviewApproval,
} from "./reviewApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendReview = {
  id: 3,
  productId: 7,
  productName: "Robe bleue",
  authorName: "Sara",
  rating: 4,
  comment: "Très jolie robe",
  approved: true,
  createdAt: "2026-12-07T09:00:00",
};

describe("reviewApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-123");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("getProductReviews convertit les avis et renvoie le total", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { content: [backendReview], page: 0, size: 12, totalElements: 1, totalPages: 1 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getProductReviews(7);

    expect(result.total).toBe(1);
    expect(result.items[0]).toMatchObject({ id: "3", author: "Sara", rating: 4 });
    expect(fetchMock.mock.calls[0][0]).toContain("/api/products/7/reviews");
  });

  test("createReview envoie la note et le commentaire nettoyé", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(201, backendReview));
    vi.stubGlobal("fetch", fetchMock);

    await createReview(7, { rating: 4, comment: "  Très jolie robe  " });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ rating: 4, comment: "Très jolie robe" });
  });

  test("createReview : message clair si l'avis existe déjà (409)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(409, { message: "Review already exists" })));

    await expect(createReview(7, { rating: 5, comment: "Super" })).rejects.toThrow(
      "Vous avez déjà donné votre avis sur ce produit.",
    );
  });

  test("averageRating calcule la moyenne", () => {
    expect(averageRating([{ rating: 5 }, { rating: 4 }])).toBe(4.5);
    expect(averageRating([])).toBe(0);
  });

  test("getMySellerReviews pagine les avis du vendeur connecté", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { content: [backendReview], page: 0, size: 12, totalElements: 13, totalPages: 2 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getMySellerReviews({ page: 0, size: 12 });

    expect(fetchMock.mock.calls[0][0]).toContain("/api/seller/reviews?page=0&size=12");
    expect(result.items[0]).toMatchObject({ product: "Robe bleue", status: "Publié" });
    expect(result.hasMore).toBe(true);
  });

  test("getAdminReviews liste tous les avis avec leur statut", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        content: [backendReview, { ...backendReview, id: 4, approved: false }],
        page: 0,
        size: 50,
        totalElements: 2,
        totalPages: 1,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getAdminReviews();

    expect(fetchMock.mock.calls[0][0]).toContain("/api/admin/reviews");
    expect(result.total).toBe(2);
    expect(result.items[0]).toMatchObject({ id: "3", productId: "7", status: "Publié" });
    expect(result.items[1]).toMatchObject({ id: "4", approved: false, status: "En attente" });
  });

  test("setReviewApproval envoie la décision de modération", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, backendReview));
    vi.stubGlobal("fetch", fetchMock);

    const updated = await setReviewApproval(3, true);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/reviews/3/approval");
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({ approved: true });
    expect(updated.approved).toBe(true);
  });
});
