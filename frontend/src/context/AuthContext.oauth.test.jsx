import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

const mocks = vi.hoisted(() => ({
  refreshCurrentUser: vi.fn(),
  loginRequest: vi.fn(),
  registerRequest: vi.fn(),
}));

vi.mock("../api/authApi", () => ({
  refreshCurrentUser: mocks.refreshCurrentUser,
  loginRequest: mocks.loginRequest,
  registerRequest: mocks.registerRequest,
}));

function Harness() {
  const { loginWithToken, isAuthenticated } = useAuth();

  return (
    <div>
      <span data-testid="auth">{String(isAuthenticated)}</span>
      <button
        type="button"
        onClick={() => {
          loginWithToken("jwt-oauth-test").catch(() => {});
        }}
      >
        oauth
      </button>
    </div>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  mocks.refreshCurrentUser.mockReset();
  mocks.loginRequest.mockReset();
  mocks.registerRequest.mockReset();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

test("loginWithToken stocke le jeton puis charge l'utilisateur", async () => {
  mocks.refreshCurrentUser.mockResolvedValue({
    id: 1,
    firstName: "Sara",
    lastName: "Alami",
    email: "sara@example.com",
    role: "client",
    status: "active",
  });

  render(
    <AuthProvider>
      <Harness />
    </AuthProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "oauth" }));

  await waitFor(() => {
    expect(screen.getByTestId("auth").textContent).toBe("true");
  });

  expect(mocks.refreshCurrentUser).toHaveBeenCalledTimes(1);
  expect(window.localStorage.getItem("dulceshop_token")).toBe("jwt-oauth-test");
});

test("échec de refreshCurrentUser : jeton supprimé et erreur propagée", async () => {
  mocks.refreshCurrentUser.mockRejectedValue(new Error("unauthorized"));

  let caughtError = null;

  function FailureHarness() {
    const { loginWithToken } = useAuth();
    return (
      <button
        type="button"
        onClick={() => {
          loginWithToken("jwt-oauth-test").catch((error) => {
            caughtError = error;
          });
        }}
      >
        oauth
      </button>
    );
  }

  render(
    <AuthProvider>
      <FailureHarness />
    </AuthProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "oauth" }));

  await waitFor(() => {
    expect(caughtError).toBeTruthy();
  });

  expect(window.localStorage.getItem("dulceshop_token")).toBeNull();
});
