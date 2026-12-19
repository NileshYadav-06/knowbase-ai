"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

// Asks "are you sure?" before something important happens.
// "children" explains what will happen, confirmLabel is the text of the red button.
export function ConfirmDialog({ open, onClose, title, confirmLabel, onConfirm, children }) {
  const [error, setError] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  function handleClose() {
    setError(null);
    onClose();
  }

  async function handleConfirm() {
    setError(null);
    setIsBusy(true);
    try {
      await onConfirm();
      handleClose();
    } catch (err) {
      setError(err);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} title={title}>
      <p className="mt-2 text-muted">{children}</p>
      {error && (
        <p role="alert" className="mt-4 rounded-sm bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {error.message}
        </p>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleConfirm} disabled={isBusy}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
