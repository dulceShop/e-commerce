import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setToken } from "../api/http";
import { AuthProvider } from "./AuthContext";
import { useWishlist, WishlistProvider } from "./WishlistContext";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const backendProduct = { id: 7, name: "Robe bleue", description: "", price: 300, stockQuantity: 5, categoryName: "Robes" };

function Probe() {
  const { count, toggleWishlist, isReady } = useWishlist();

  return (
    <div>
      <span data-testid="count">{count}</span>
      <span data-testid="ready">{String(isReady)}</span>
      <button onClick={() => toggleWishlist("7")}>toggle</button>
    </div>
  );
}

function renderProbe() {
  return render(
    <AuthProvider>
      <WishlistProvider>
        <Probe />
      </WishlistProvider>
    </AuthProvider>,
  );
}

beforeEach(() => window.localStorage.clear());

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("visiteur : les favoris restent dans le navigateur, sans appel réseau", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  renderProbe();
  await act(async () => screen.getByText("toggle").click());

  expect(screen.getByTestId("count").textContent).toBe("1");
  expect(JSON.parse(window.localStorage.getItem("dulceshop_wishlist"))).toEqual(["7"]);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("client connecté : ajoute le favori via l'API puis recharge la liste", async () => {
  setToken("jwt-123");
  window.localStorage.setItem(
    "dulceshop_auth_user",
    JSON.stringify({ id: 1, firstName: "Sara", lastName: "A", email: "s@x.co", role: "client" }),
  );
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(jsonResponse(200, [])) // chargement initial
    .mockResolvedValueOnce(jsonResponse(201, backendProduct)) // POST
    .mockResolvedValueOnce(jsonResponse(200, [backendProduct])); // rechargement
  vi.stubGlobal("fetch", fetchMock);

  renderProbe();
  await waitFor(() => expect(screen.getByTestId("ready").textContent).toBe("true"));

  await act(async () => screen.getByText("toggle").click());

  await waitFor(() => expect(screen.getByTestId("count").textContent).toBe("1"));
  expect(fetchMock.mock.calls[1][1].method).toBe("POST");
});
