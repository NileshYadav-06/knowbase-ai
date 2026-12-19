"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

// Asks "are you sure?" before something is deleted.
// "children" explains what will be deleted.
export function DeleteDialog({ open, onClose, title, onDelete, children }) {
  const [error, setError] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  function handleClose() {
    setError(null);
    onClose();
  }

  async function handleDelete() {
    setError(null);
    setIsBusy(true);
    try {
      await onDelete();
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
        <Button variant="danger" onClick={handleDelete} disabled={isBusy}>
          Delete
        </Button>
      </div>
    </Dialog>
  );
}
