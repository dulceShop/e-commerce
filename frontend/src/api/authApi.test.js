import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { loginRequest, registerRequest } from "./authApi";
import { getToken } from "./http";

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  };
}

const profile = {
  id: 1,
  firstName: "Sara",
  lastName: "Alaoui",
  email: "sara@example.com",
  phone: null,
  role: "CUSTOMER",
};

describe("authApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("connexion : stocke le jeton et convertit le rôle CUSTOMER en client", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(200, { token: "jwt-123", tokenType: "Bearer" }))
      .mockResolvedValueOnce(jsonResponse(200, profile));
    vi.stubGlobal("fetch", fetchMock);

    const user = await loginRequest({ email: " Sara@Example.com ", password: "Secret123!" });

    expect(user.role).toBe("client");
    expect(user.phone).toBe("");
    expect(getToken()).toBe("jwt-123");
    // Le profil est demandé avec le jeton dans l'en-tête Authorization.
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer jwt-123");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).email).toBe("sara@example.com");
  });

  test("connexion : message clair si les identifiants sont refusés (401)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(401, { message: "Invalid" })));

    await expect(loginRequest({ email: "a@b.co", password: "x" })).rejects.toThrow(
      "Adresse e-mail ou mot de passe incorrect.",
    );
    expect(getToken()).toBeNull();
  });

  test("inscription : message clair si l'e-mail existe déjà (409)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(409, { message: "Email used" })));

    await expect(
      registerRequest({
        role: "client",
        firstName: "Sara",
        lastName: "Alaoui",
        email: "sara@example.com",
        phone: "0600000000",
        password: "Secret123!",
      }),
    ).rejects.toThrow("Un compte existe déjà avec cette adresse e-mail.");
  });

  test("serveur injoignable : message explicite", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(loginRequest({ email: "a@b.co", password: "x" })).rejects.toThrow(
      "Impossible de joindre le serveur",
    );
  });
});
