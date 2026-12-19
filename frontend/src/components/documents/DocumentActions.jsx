"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Menu } from "@/components/ui/Menu";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";

// The "⋯" menu of one document, with its rename and delete windows.
// onRenamed and onDeleted let the page update what it shows.
export function DocumentActions({ document, onRenamed, onDeleted }) {
  const showToast = useToast();
  // Which window is open: "rename", "delete" or null
  const [openDialog, setOpenDialog] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);

  function open(name) {
    setError(null);
    setOpenDialog(name);
  }

  function close() {
    setOpenDialog(null);
  }

  // Runs a request and shows its error inside the open window
  async function run(action) {
    setError(null);
    setIsBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err);
    } finally {
      setIsBusy(false);
    }
  }

  function handleRename(event) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name");

    run(async () => {
      const data = await api.patch(`/documents/${document.id}`, { name });
      close();
      showToast("Document renamed");
      onRenamed(data.document);
    });
  }

  function handleDelete() {
    run(async () => {
      await api.delete(`/documents/${document.id}`);
      close();
      showToast("Document deleted");
      onDeleted();
    });
  }

  return (
    <>
      <Menu
        label={`Actions for ${document.name}`}
        items={[
          { label: "Open PDF", href: `/api/documents/${document.id}/file` },
          { label: "Rename", onSelect: () => open("rename") },
          { label: "Delete", onSelect: () => open("delete"), isDanger: true },
        ]}
      />

      <Dialog open={openDialog === "rename"} onClose={close} title="Rename document">
        <form onSubmit={handleRename} noValidate className="mt-4">
          <TextField
            label="Name"
            name="name"
            defaultValue={document.name}
            autoComplete="off"
            error={error && (error.fields.name || error.message)}
          />
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={isBusy}>
              Rename
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={openDialog === "delete"} onClose={close} title="Delete this document?">
        <p className="mt-2 text-muted">
          <span className="font-medium wrap-anywhere text-foreground">{document.name}</span> and its text will be
          deleted. This can&apos;t be undone.
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-sm bg-danger-soft px-3 py-2.5 text-sm text-danger">
            {error.message}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={isBusy}>
            Delete
          </Button>
        </div>
      </Dialog>
    </>
  );
}
