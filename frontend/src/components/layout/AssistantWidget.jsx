import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { sendAssistantMessage } from "../../api/assistantApi";
import { useAuth } from "../../context/AuthContext";

const MAX_MESSAGE_LENGTH = 500;

function errorMessage(status) {
  if (status === 429) {
    return "Trop de messages envoyés. Réessayez dans quelques minutes.";
  }
  if (status === 503) {
    return "L'assistant est momentanément indisponible. Réessayez dans quelques instants.";
  }
  return "Impossible de contacter l'assistant pour le moment.";
}

export default function AssistantWidget() {
  const { isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isAuthenticated) {
    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isLoading) return;

    setMessages((current) => [...current, { role: "user", text }]);
    setDraft("");
    setError("");
    setIsLoading(true);

    try {
      const data = await sendAssistantMessage(text, conversationId);
      setMessages((current) => [
        ...current,
        { role: "assistant", text: data?.reply || "Aucune réponse reçue." },
      ]);
      if (data?.conversationId) {
        setConversationId(data.conversationId);
      }
    } catch (requestError) {
      setError(errorMessage(requestError?.status));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="Assistant d'achat"
          className="flex h-[420px] w-[min(22rem,calc(100vw-2.5rem))] flex-col border border-neutral-300 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-black px-4 py-3 text-white">
            <div>
              <p className="eyebrow text-[#C6A77A]">DulceShop</p>
              <h2 className="font-serif text-base">Assistant d'achat</h2>
            </div>
            <button
              type="button"
              aria-label="Fermer l'assistant"
              onClick={() => setIsOpen(false)}
              className="grid h-8 w-8 place-items-center text-neutral-300 hover:text-white"
            >
              <X size={18} />
            </button>
          </header>

          <div
            role="log"
            className="flex-1 space-y-3 overflow-y-auto bg-[#F5F0E8] p-4 text-sm"
          >
            {messages.length === 0 && (
              <p className="text-neutral-600">
                Bonjour ! Posez-moi une question sur notre catalogue de mode et d'accessoires.
              </p>
            )}
            {messages.map((entry, index) => (
              <div
                key={index}
                className={`max-w-[90%] px-3 py-2 ${
                  entry.role === "user"
                    ? "ml-auto bg-black text-white"
                    : "bg-white text-black"
                }`}
              >
                {entry.text}
              </div>
            ))}
            {isLoading && (
              <p className="text-neutral-600" aria-live="polite">
                Envoi en cours…
              </p>
            )}
            {error && (
              <p role="alert" className="bg-red-50 px-3 py-2 text-red-800">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-neutral-200 p-3">
            <input
              type="text"
              aria-label="Votre message"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Votre question sur le catalogue…"
              className="min-w-0 flex-1 border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#8B6B3E]"
            />
            <button
              type="submit"
              disabled={isLoading || !draft.trim()}
              aria-label="Envoyer le message"
              className="grid h-10 w-10 place-items-center bg-[#8B6B3E] text-white transition-colors hover:bg-[#6E5430] disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        aria-label="Ouvrir l'assistant"
        onClick={() => setIsOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full bg-[#8B6B3E] px-4 py-3 font-semibold text-white shadow-lg transition-colors hover:bg-[#6E5430]"
      >
        <MessageCircle size={18} />
        <span className="text-xs tracking-wide uppercase">Assistant</span>
      </button>
    </div>
  );
}
