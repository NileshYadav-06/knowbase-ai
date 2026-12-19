"use client";

import { useEffect, useState } from "react";

// Shown until the answer arrives. Gemini takes about a second. The local AI can
// take a minute the first time, so after a while we explain why.
export function WaitingForAnswer() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="flex items-center gap-3 text-muted">
      <span className="size-5 shrink-0 animate-spin rounded-full border-2 border-border border-t-primary" />
      {isSlow
        ? "Still working. The local AI needs up to a minute when it has not been used for a while."
        : "Looking through your documents"}
    </div>
  );
}
