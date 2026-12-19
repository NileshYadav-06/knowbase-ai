import { useEffect } from "react";

const PAUSE_MS = 3000;

// Calls "load" every 3 seconds while isActive is true. Used to notice when the
// server has finished a document. "load" should come from useCallback,
// otherwise the timer starts again on every render.
export function usePolling(isActive, load) {
  useEffect(() => {
    if (!isActive) {
      return;
    }
    const timer = setInterval(load, PAUSE_MS);
    return () => clearInterval(timer);
  }, [isActive, load]);
}
