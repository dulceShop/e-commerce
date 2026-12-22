import { apiRequest } from "./http";

export function sendAssistantMessage(message, conversationId) {
  return apiRequest("/api/assistant/chat", {
    method: "POST",
    body: {
      message,
      ...(conversationId ? { conversationId } : {}),
    },
  });
}
