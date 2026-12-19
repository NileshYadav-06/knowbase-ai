"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";

// Asks for a new name. onRename sends it to the server; if that fails,
// its error is shown next to the field and the window stays open.
export function RenameDialog({ open, onClose, title, currentName, onRename }) {
  const [error, setError] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  function handleClose() {
    setError(null);
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name");

    setError(null);
    setIsBusy(true);
    try {
      await onRename(name);
      handleClose();
    } catch (err) {
      setError(err);
    } finally {
      setIsBusy(false);
    }
  }

  // The server calls the field "name" for documents and "title" for chats
  const message = error && (error.fields?.name || error.fields?.title || error.message);

  return (
    <Dialog open={open} onClose={handleClose} title={title}>
      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <TextField label="Name" name="name" defaultValue={currentName} autoComplete="off" error={message} />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isBusy}>
            Rename
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
