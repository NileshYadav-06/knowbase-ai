"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const ToastContext = createContext(null);

// Shows one short message at the bottom of the screen.
// Usage: const showToast = useToast();  showToast("Saved");  showToast("Failed", "error");
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  // Success messages disappear after 5 seconds.
  // Errors stay until the user closes them, so they can't be missed.
  useEffect(() => {
    if (toast?.type !== "success") {
      return;
    }
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* This box is always on the page: screen readers only announce
          messages that appear inside a box they already know about */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
        {toast && (
          <div
            className={`pointer-events-auto flex animate-arrive [--from:0_16px] items-center gap-2 rounded-sm py-1 pr-1 pl-4 text-sm text-on-solid shadow-popover ${
              toast.type === "error" ? "bg-danger" : "bg-foreground"
            }`}
          >
            <p>{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close message"
              className="flex size-10 items-center justify-center rounded-sm -outline-offset-4 outline-on-solid hover:bg-on-solid/15"
            >
              <Icon name="close" className="size-4" />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
