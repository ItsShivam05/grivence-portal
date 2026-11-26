"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

// Context API for a small piece of global UI state: toast notifications.
const ToastContext = createContext(null);

const STYLES = {
  success: { icon: "✓", className: "bg-slate-900" },
  error: { icon: "!", className: "bg-red-600" },
  info: { icon: "i", className: "bg-blue-700" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const notify = useCallback(
    (message, type = "success") => {
      const id = crypto.randomUUID();
      setToasts((list) => [...list.slice(-3), { id, message, type }]); // immutable update, max 4 visible
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  // Memoise the value so consumers don't re-render on every provider render.
  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext value={value}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((t) => {
          const style = STYLES[t.type] ?? STYLES.success;
          return (
            <div
              key={t.id}
              className={`flex animate-slide-in items-start gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${style.className}`}
            >
              <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                {style.icon}
              </span>
              <p className="flex-1">{t.message}</p>
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="text-white/70 hover:text-white">
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
