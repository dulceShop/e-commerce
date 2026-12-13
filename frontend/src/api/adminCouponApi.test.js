import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setToken } from "./http";
import {
  createAdminCoupon,
  getAdminCoupons,
  setCouponActive,
  updateAdminCoupon,
} from "./adminCouponApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendCoupon = {
  id: 1,
  code: "DULCE10",
  discountPercent: 10,
  active: true,
  expiresAt: null,
  createdAt: "2026-12-01T10:00:00",
};

describe("adminCouponApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("getAdminCoupons convertit statut et identifiant", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, [backendCoupon, { ...backendCoupon, id: 2, active: false }]),
    );
    vi.stubGlobal("fetch", fetchMock);

    const coupons = await getAdminCoupons();

    expect(fetchMock.mock.calls[0][0]).toContain("/api/admin/coupons");
    expect(coupons[0]).toMatchObject({ id: "1", code: "DULCE10", status: "Actif" });
    expect(coupons[1]).toMatchObject({ id: "2", status: "Inactif" });
  });

  test("createAdminCoupon nettoie le code et active par défaut", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(201, { ...backendCoupon, code: "SUMMER20", discountPercent: 20 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const created = await createAdminCoupon({
      code: " summer20 ",
      discountPercent: "20",
      expiresAt: "",
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      code: "summer20",
      discountPercent: 20,
      expiresAt: null,
      active: true,
    });
    expect(created.code).toBe("SUMMER20");
  });

  test("updateAdminCoupon envoie la date d'expiration", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { ...backendCoupon, expiresAt: "2027-06-30T23:59:00" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await updateAdminCoupon("1", {
      code: "DULCE15",
      discountPercent: 15,
      expiresAt: "2027-06-30T23:59:00",
    });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/coupons/1");
    expect(options.method).toBe("PUT");
    expect(JSON.parse(options.body)).toMatchObject({
      code: "DULCE15",
      discountPercent: 15,
      expiresAt: "2027-06-30T23:59:00",
    });
  });

  test("setCouponActive désactive le code", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { ...backendCoupon, active: false }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const updated = await setCouponActive("1", false);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/coupons/1/active");
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({ active: false });
    expect(updated.status).toBe("Inactif");
  });
});
