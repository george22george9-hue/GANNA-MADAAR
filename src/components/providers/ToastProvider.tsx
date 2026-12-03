"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-20 md:bottom-6 start-4 end-4 md:start-auto md:end-6 z-50 flex flex-col gap-2 pointer-events-none items-center md:items-end">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium animate-fade-in max-w-sm"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor:
                toast.type === "error"
                  ? "var(--rose)"
                  : toast.type === "success"
                  ? "var(--sage)"
                  : "var(--border-soft)",
              color: "var(--text-primary)",
            }}
          >
            {toast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: "var(--sage)" }} />
            )}
            {toast.type === "error" && (
              <AlertCircle className="w-4 h-4 shrink-0" style={{ color: "var(--rose)" }} />
            )}
            {toast.type === "info" && (
              <Info className="w-4 h-4 shrink-0" style={{ color: "var(--text-secondary)" }} />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
