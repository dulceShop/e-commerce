import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import AssistantWidget from "./AssistantWidget";
import { ApiError } from "../../api/http";

const mocks = vi.hoisted(() => ({
  sendAssistantMessage: vi.fn(),
  isAuthenticated: true,
}));

vi.mock("../../api/assistantApi", () => ({
  sendAssistantMessage: mocks.sendAssistantMessage,
}));

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ isAuthenticated: mocks.isAuthenticated }),
}));

beforeEach(() => {
  mocks.sendAssistantMessage.mockReset();
  mocks.isAuthenticated = true;
});

afterEach(() => {
  cleanup();
});

function openWidget() {
  fireEvent.click(screen.getByRole("button", { name: "Ouvrir l'assistant" }));
}

test("widget masqué si l'utilisateur est déconnecté", () => {
  mocks.isAuthenticated = false;

  render(<AssistantWidget />);

  expect(screen.queryByRole("button", { name: "Ouvrir l'assistant" })).toBeNull();
  expect(mocks.sendAssistantMessage).not.toHaveBeenCalled();
});

test("envoi d'un message et affichage de la réponse avec conversationId", async () => {
  mocks.sendAssistantMessage
    .mockResolvedValueOnce({ reply: "Le sac cuir est à 450 MAD.", conversationId: "conv-42" })
    .mockResolvedValueOnce({ reply: "Il est en stock.", conversationId: "conv-42" });

  render(<AssistantWidget />);
  openWidget();

  fireEvent.change(screen.getByLabelText("Votre message"), {
    target: { value: "Prix du sac ?" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Envoyer le message" }));

  await waitFor(() => {
    expect(screen.getByText("Le sac cuir est à 450 MAD.")).toBeTruthy();
  });
  expect(mocks.sendAssistantMessage).toHaveBeenCalledWith("Prix du sac ?", null);

  fireEvent.change(screen.getByLabelText("Votre message"), {
    target: { value: "Est-il en stock ?" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Envoyer le message" }));

  await waitFor(() => {
    expect(screen.getByText("Il est en stock.")).toBeTruthy();
  });
  expect(mocks.sendAssistantMessage).toHaveBeenLastCalledWith("Est-il en stock ?", "conv-42");
});

test("affiche un message en français sur une erreur 429", async () => {
  mocks.sendAssistantMessage.mockRejectedValue(new ApiError("Trop de requêtes", 429));

  render(<AssistantWidget />);
  openWidget();

  fireEvent.change(screen.getByLabelText("Votre message"), { target: { value: "Bonjour" } });
  fireEvent.click(screen.getByRole("button", { name: "Envoyer le message" }));

  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe(
      "Trop de messages envoyés. Réessayez dans quelques minutes.",
    );
  });
});

test("affiche un message en français sur une erreur 503", async () => {
  mocks.sendAssistantMessage.mockRejectedValue(new ApiError("Service indisponible", 503));

  render(<AssistantWidget />);
  openWidget();

  fireEvent.change(screen.getByLabelText("Votre message"), { target: { value: "Bonjour" } });
  fireEvent.click(screen.getByRole("button", { name: "Envoyer le message" }));

  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe(
      "L'assistant est momentanément indisponible. Réessayez dans quelques instants.",
    );
  });
});

test("indique l'état de chargement pendant l'envoi", async () => {
  let resolveRequest;
  mocks.sendAssistantMessage.mockReturnValue(
    new Promise((resolve) => {
      resolveRequest = resolve;
    }),
  );

  render(<AssistantWidget />);
  openWidget();

  fireEvent.change(screen.getByLabelText("Votre message"), { target: { value: "Bonjour" } });
  fireEvent.click(screen.getByRole("button", { name: "Envoyer le message" }));

  expect(screen.getByText("Envoi en cours…")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Envoyer le message" }).disabled).toBe(true);

  resolveRequest({ reply: "Bonjour !", conversationId: "conv-1" });

  await waitFor(() => {
    expect(screen.getByText("Bonjour !")).toBeTruthy();
  });
});
