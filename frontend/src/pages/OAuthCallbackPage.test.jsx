import { cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import OAuthCallbackPage from "./OAuthCallbackPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  loginWithToken: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mocks.navigate };
});

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ loginWithToken: mocks.loginWithToken }),
}));

beforeEach(() => {
  mocks.navigate.mockReset();
  mocks.loginWithToken.mockReset();
  window.location.hash = "";
  window.history.replaceState(null, "", "/connexion/oauth2");
});

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

test("jeton valide : loginWithToken appelé une fois puis redirection selon le rôle", async () => {
  window.location.hash = "#token=jwt-oauth-test";
  mocks.loginWithToken.mockResolvedValue({ role: "client" });

  render(
    <MemoryRouter initialEntries={["/connexion/oauth2#token=jwt-oauth-test"]}>
      <OAuthCallbackPage />
    </MemoryRouter>,
  );

  await waitFor(() => {
    expect(mocks.loginWithToken).toHaveBeenCalledTimes(1);
  });

  expect(mocks.loginWithToken).toHaveBeenCalledWith("jwt-oauth-test");
  expect(mocks.navigate).toHaveBeenCalledWith("/compte", { replace: true });
  expect(window.location.hash).toBe("");
});

test("sans jeton : redirection vers /connexion avec oauthError", async () => {
  window.location.hash = "";

  render(
    <MemoryRouter initialEntries={["/connexion/oauth2"]}>
      <OAuthCallbackPage />
    </MemoryRouter>,
  );

  await waitFor(() => {
    expect(mocks.navigate).toHaveBeenCalledWith(
      "/connexion?oauthError=Connexion%20OAuth%20impossible.",
      { replace: true },
    );
  });

  expect(mocks.loginWithToken).not.toHaveBeenCalled();
});

test("échec de loginWithToken : redirection vers /connexion avec oauthError", async () => {
  window.location.hash = "#token=jwt-oauth-test";
  mocks.loginWithToken.mockRejectedValue(new Error("échec"));

  render(
    <MemoryRouter initialEntries={["/connexion/oauth2#token=jwt-oauth-test"]}>
      <OAuthCallbackPage />
    </MemoryRouter>,
  );

  await waitFor(() => {
    expect(mocks.navigate).toHaveBeenCalledWith(
      "/connexion?oauthError=Connexion%20OAuth%20impossible.",
      { replace: true },
    );
  });

  expect(mocks.loginWithToken).toHaveBeenCalledTimes(1);
});
