import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import CheckoutPage from "./CheckoutPage";

afterEach(cleanup);

// L'état d'authentification est piloté par chaque test via `mocks.user`.
const mocks = vi.hoisted(() => ({ user: null }));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: mocks.user }),
}));

vi.mock("../context/CartContext", () => ({
  useCart: () => ({
    items: [
      {
        key: "1-Unique-Standard",
        quantity: 1,
        product: { id: 1, name: "Sac", price: 500, stock: 3, image: "" },
      },
    ],
    subtotal: 500,
    clearCart: vi.fn(),
  }),
}));

vi.mock("../api/addressApi", () => ({
  getMyAddresses: vi.fn(() => Promise.resolve([])),
  addAddress: vi.fn(() => Promise.resolve()),
  formatAddress: () => "adresse",
}));

vi.mock("../api/orderApi", () => ({
  createOrder: vi.fn(),
  payOrder: vi.fn(),
}));

function renderCheckout() {
  return render(
    <MemoryRouter initialEntries={["/commande"]}>
      <CheckoutPage />
    </MemoryRouter>,
  );
}

test("un visiteur doit se connecter ou créer un compte pour commander", () => {
  mocks.user = null;
  renderCheckout();

  expect(
    screen.getByRole("heading", { name: "Connectez-vous pour commander" }),
  ).toBeTruthy();
  expect(screen.getByRole("link", { name: "Se connecter" }).getAttribute("href")).toBe(
    "/connexion",
  );
  expect(
    screen.getByRole("link", { name: "Créer un compte" }).getAttribute("href"),
  ).toBe("/inscription");
  expect(
    screen.queryByRole("button", { name: "Confirmer la commande" }),
  ).toBeNull();
});

test("un client retrouve son formulaire prérempli", () => {
  mocks.user = {
    id: 7,
    role: "client",
    firstName: "Sara",
    lastName: "Alami",
    email: "sara@example.com",
  };
  renderCheckout();

  expect(screen.getByDisplayValue("Sara")).toBeTruthy();
  expect(screen.getByDisplayValue("Alami")).toBeTruthy();
  expect(screen.queryByText("Connectez-vous pour commander")).toBeNull();
});

test("changer de compte efface les données du client précédent", () => {
  mocks.user = { id: 7, role: "client", firstName: "Sara", lastName: "Alami" };
  const { rerender } = renderCheckout();

  fireEvent.change(screen.getByPlaceholderText("Adresse"), {
    target: { value: "12 rue du Client Précédent" },
  });
  expect(screen.getByPlaceholderText("Adresse").value).toBe(
    "12 rue du Client Précédent",
  );

  mocks.user = { id: 8, role: "client", firstName: "Nora", lastName: "Bennani" };
  rerender(
    <MemoryRouter initialEntries={["/commande"]}>
      <CheckoutPage />
    </MemoryRouter>,
  );

  expect(screen.getByDisplayValue("Nora")).toBeTruthy();
  expect(screen.getByPlaceholderText("Adresse").value).toBe("");
});

test("la déconnexion ferme immédiatement l'accès à la commande", () => {
  mocks.user = { id: 7, role: "client", firstName: "Sara", lastName: "Alami" };
  const { rerender } = renderCheckout();

  expect(screen.queryByText("Connectez-vous pour commander")).toBeNull();

  mocks.user = null;
  rerender(
    <MemoryRouter initialEntries={["/commande"]}>
      <CheckoutPage />
    </MemoryRouter>,
  );

  expect(
    screen.getByRole("heading", { name: "Connectez-vous pour commander" }),
  ).toBeTruthy();
  expect(screen.queryByPlaceholderText("Adresse")).toBeNull();
});
