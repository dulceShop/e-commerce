import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setToken } from "./http";
import { ROLE_FILTERS, getAdminUsers, setUserActive } from "./adminUserApi";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendUser = {
  id: 5,
  firstName: "Sara",
  lastName: "Alaoui",
  email: "sara@example.com",
  role: "CUSTOMER",
  active: true,
  createdAt: "2026-12-01T10:00:00",
};

describe("adminUserApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-admin");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("getAdminUsers envoie le rôle et la recherche, puis convertit les comptes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        content: [backendUser, { ...backendUser, id: 6, role: "SELLER", active: false }],
        page: 0,
        size: 50,
        totalElements: 2,
        totalPages: 1,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await getAdminUsers({ role: ROLE_FILTERS.Vendeur, q: " sara " });

    const url = fetchMock.mock.calls[0][0];
    expect(url).toContain("/api/admin/users?");
    expect(url).toContain("role=SELLER");
    expect(url).toContain("q=sara");
    expect(result.total).toBe(2);
    expect(result.items[0]).toMatchObject({ id: "5", name: "Sara Alaoui", role: "Client", status: "Actif" });
    expect(result.items[1]).toMatchObject({ id: "6", role: "Vendeur", status: "Suspendu", active: false });
  });

  test("getAdminUsers n'envoie ni rôle ni recherche quand ils sont vides", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await getAdminUsers({ role: ROLE_FILTERS.Tous, q: "  " });

    const url = fetchMock.mock.calls[0][0];
    expect(url).not.toContain("role=");
    expect(url).not.toContain("q=");
  });

  test("setUserActive envoie la décision de suspension", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ...backendUser, active: false }));
    vi.stubGlobal("fetch", fetchMock);

    const updated = await setUserActive("5", false);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain("/api/admin/users/5/active");
    expect(options.method).toBe("PATCH");
    expect(JSON.parse(options.body)).toEqual({ active: false });
    expect(updated.status).toBe("Suspendu");
  });
});
