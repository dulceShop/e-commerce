import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { addAddress, deleteAddress, formatAddress, setPrimaryAddress, updateAddress } from "./addressApi";
import { changePasswordRequest, updateProfileRequest } from "./authApi";
import { setToken } from "./http";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => (body === null ? Promise.reject(new Error("no body")) : Promise.resolve(body)) };
}

describe("compte client", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setToken("jwt-123");
  });
  afterEach(() => vi.unstubAllGlobals());

  test("updateProfileRequest envoie les champs nettoyés et convertit le rôle", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(200, { id: 1, firstName: "Sara", lastName: "Alaoui", email: "s@x.co", phone: "0600", role: "CUSTOMER" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const user = await updateProfileRequest({ firstName: " Sara ", lastName: "Alaoui", phone: " 0600 " });

    expect(fetchMock.mock.calls[0][1].method).toBe("PUT");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ firstName: "Sara", lastName: "Alaoui", phone: "0600" });
    expect(user.role).toBe("client");
  });

  test("changePasswordRequest : message clair si le mot de passe actuel est faux", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(400, { message: "Current password is incorrect" })));

    await expect(changePasswordRequest({ currentPassword: "x", newPassword: "Secret123!" })).rejects.toThrow(
      "Le mot de passe actuel est incorrect.",
    );
  });

  test("adresses : routes utilisées", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {}));
    vi.stubGlobal("fetch", fetchMock);
    const data = { street: "1 rue X", city: "Oujda", postalCode: "60000", country: "Maroc" };

    await addAddress(data);
    await updateAddress(5, data);
    await setPrimaryAddress(5);
    await deleteAddress(5);

    const calls = fetchMock.mock.calls.map(([url, options]) => `${options.method} ${url.replace(/^.*\/api/, "/api")}`);
    expect(calls).toEqual([
      "POST /api/me/addresses",
      "PUT /api/me/addresses/5",
      "PUT /api/me/addresses/5/primary",
      "DELETE /api/me/addresses/5",
    ]);
  });

  test("formatAddress produit une seule ligne", () => {
    expect(formatAddress({ street: "1 rue X", postalCode: "60000", city: "Oujda", country: "Maroc" })).toBe(
      "1 rue X, 60000 Oujda, Maroc",
    );
  });
});
