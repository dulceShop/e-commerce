import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setToken } from "../../api/http";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import ProfileSection from "./ProfileSection";

beforeEach(() => {
  window.localStorage.clear();
  setToken("jwt-123");
  window.localStorage.setItem(
    "dulceshop_auth_user",
    JSON.stringify({ id: 1, firstName: "Sara", lastName: "Alaoui", email: "s@x.co", phone: "", role: "client" }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("modifier le profil envoie la mise à jour et affiche le nouveau prénom", async () => {
  const fetchMock = vi.fn(async (url, options = {}) => {
    const path = String(url);

    if (path.endsWith("/api/seller-profiles/me")) {
      return { ok: false, status: 404, json: () => Promise.resolve({}) };
    }

    if (options.method === "PUT") {
      return {
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({ id: 1, firstName: "Salma", lastName: "Alaoui", email: "s@x.co", phone: "0600", role: "CUSTOMER" }),
      };
    }

    return {
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({ id: 1, firstName: "Sara", lastName: "Alaoui", email: "s@x.co", phone: "", role: "CUSTOMER" }),
    };
  });
  vi.stubGlobal("fetch", fetchMock);

  render(
    <ToastProvider>
      <AuthProvider>
        <ProfileSection />
      </AuthProvider>
    </ToastProvider>,
  );

  fireEvent.click(screen.getByText("Modifier mon profil"));
  fireEvent.change(screen.getByLabelText("Prénom"), { target: { value: "Salma" } });
  fireEvent.click(screen.getByText("Enregistrer"));

  await waitFor(() => expect(screen.getByText("Salma")).toBeTruthy());

  const putCall = fetchMock.mock.calls.find(
    ([, options]) => options?.method === "PUT",
  );
  expect(putCall).toBeTruthy();
  expect(JSON.parse(putCall[1].body).firstName).toBe("Salma");
});

test("la confirmation du mot de passe doit correspondre (aucun appel réseau)", () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  render(
    <ToastProvider>
      <AuthProvider>
        <ProfileSection />
      </AuthProvider>
    </ToastProvider>,
  );

  fireEvent.change(screen.getByLabelText("Mot de passe actuel"), { target: { value: "ancien" } });
  fireEvent.change(screen.getByLabelText("Nouveau mot de passe"), { target: { value: "Secret123!" } });
  fireEvent.change(screen.getByLabelText("Confirmer le nouveau mot de passe"), { target: { value: "Autre123!" } });
  fireEvent.click(screen.getByText("Modifier le mot de passe"));

  expect(
    fetchMock.mock.calls.some(([, options]) => options?.method === "PUT"),
  ).toBe(false);
});