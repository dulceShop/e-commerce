import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = `${Date.now()}-${Math.random()}`;

      setToasts((currentToasts) => [...currentToasts, { id, message, type }]);

      window.setTimeout(() => {
        removeToast(id);
      }, 4000);
    },
    [removeToast],
  );

  const value = useMemo(
    () => ({
      showToast,
      success: (message) => showToast(message, "success"),
      error: (message) => showToast(message, "error"),
    }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        className="fixed right-4 bottom-4 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const isError = toast.type === "error";

          return (
            <div
              key={toast.id}
              className={`flex items-start gap-3 border p-4 text-sm ${
                isError
                  ? "border-[#B3261E] bg-white text-[#B3261E]"
                  : "border-black bg-black text-white"
              }`}
            >
              {isError ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
              <p className="flex-1 leading-6">{toast.message}</p>
              <button
                type="button"
                aria-label="Fermer la notification"
                onClick={() => removeToast(toast.id)}
              >
                <X size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast doit être utilisé dans ToastProvider.");
  }

  return context;
}