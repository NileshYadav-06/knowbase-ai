"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// Tells people where their question goes BEFORE they ask it.
// With the local AI nothing leaves the computer, so there is nothing to warn about.
export function GeminiNotice() {
  // "gemini", "ollama", or null while we don't know
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    api
      .get("/settings/ai")
      .then((data) => setProvider(data.provider))
      // If we can't find out, show the warning to be on the safe side
      .catch(() => setProvider("gemini"));
  }, []);

  if (!provider) {
    // Keeps the space free, so the page doesn't jump
    return <p className="text-sm">&nbsp;</p>;
  }
  if (provider === "ollama") {
    return <p className="text-sm text-muted">Answers are written on this computer. Nothing is sent to an AI company.</p>;
  }
  return (
    <p className="text-sm text-muted">
      Google Gemini writes the answers. Google may use and read what is sent, so don&apos;t ask about private
      documents.{" "}
      <Link href="/settings" className="rounded-sm font-medium text-primary hover:text-primary-hover">
        Use only the local AI
      </Link>
    </p>
  );
}
