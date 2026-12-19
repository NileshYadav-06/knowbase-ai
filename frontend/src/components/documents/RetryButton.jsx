"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";

// Asks the server to process a failed document again.
// onRetried receives the document with its new status.
export function RetryButton({ documentId, onRetried }) {
  const showToast = useToast();
  const [isBusy, setIsBusy] = useState(false);

  async function handleClick() {
    setIsBusy(true);
    try {
      const data = await api.post(`/documents/${documentId}/retry`);
      onRetried(data.document);
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Button variant="secondary" onClick={handleClick} disabled={isBusy}>
      Try again
    </Button>
  );
}
