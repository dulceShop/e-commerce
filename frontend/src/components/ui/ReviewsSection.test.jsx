import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { setToken } from "../../api/http";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import ReviewsSection from "./ReviewsSection";

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

const page = (content) => ({ content, page: 0, size: 12, totalElements: content.length, totalPages: 1 });
const review = { id: 3, productId: 7, authorName: "Sara", rating: 4, comment: "Très jolie robe", createdAt: "2026-12-07T09:00:00" };

function renderSection() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <ReviewsSection productId="7" />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("visiteur : voit les avis et une invitation à se connecter", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, page([review]))));

  renderSection();

  await waitFor(() => expect(screen.getByText("Très jolie robe")).toBeTruthy());
  expect(screen.getByText("Connectez-vous")).toBeTruthy();
  expect(screen.queryByText("Publier mon avis")).toBeNull();
});

test("client : peut envoyer un avis", async () => {
  setToken("jwt-123");
  window.localStorage.setItem(
    "dulceshop_auth_user",
    JSON.stringify({ id: 1, firstName: "Sara", lastName: "A", email: "s@x.co", role: "client" }),
  );
  const fetchMock = vi.fn(async (url, options = {}) => {
    const path = String(url);

    // Requêtes de resynchronisation de la session (AuthProvider).
    if (path.endsWith("/api/me")) {
      return jsonResponse(200, {
        id: 1,
        firstName: "Sara",
        lastName: "A",
        email: "s@x.co",
        role: "CUSTOMER",
      });
    }

    if (path.endsWith("/api/seller-profiles/me")) {
      return jsonResponse(404, {});
    }

    if (options.method === "POST") {
      return jsonResponse(201, review);
    }

    return jsonResponse(200, page([]));
  });
  vi.stubGlobal("fetch", fetchMock);

  renderSection();

  await waitFor(() => expect(screen.getByText("Publier mon avis")).toBeTruthy());
  fireEvent.click(screen.getByLabelText("4 étoiles"));
  fireEvent.change(screen.getByLabelText("Votre commentaire"), { target: { value: "Très jolie robe" } });
  fireEvent.click(screen.getByText("Publier mon avis"));

  const postCall = await waitFor(() => {
    const call = fetchMock.mock.calls.find(
      ([, options]) => options?.method === "POST",
    );
    expect(call).toBeTruthy();
    return call;
  });

  expect(JSON.parse(postCall[1].body)).toEqual({ rating: 4, comment: "Très jolie robe" });
});
