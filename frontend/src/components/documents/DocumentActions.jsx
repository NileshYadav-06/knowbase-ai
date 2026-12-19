"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Menu } from "@/components/ui/Menu";
import { RenameDialog } from "@/components/ui/RenameDialog";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";

// The "⋯" menu of one document, with its rename and delete windows.
// onRenamed and onDeleted let the page update what it shows.
export function DocumentActions({ document, onRenamed, onDeleted }) {
  const router = useRouter();
  const showToast = useToast();
  // Which window is open: "rename", "delete" or null
  const [openDialog, setOpenDialog] = useState(null);

  async function handleRename(name) {
    const data = await api.patch(`/documents/${document.id}`, { name });
    showToast("Document renamed");
    onRenamed(data.document);
  }

  async function handleDelete() {
    await api.delete(`/documents/${document.id}`);
    showToast("Document deleted");
    onDeleted();
  }

  const items = [
    { label: "Open PDF", href: `/api/documents/${document.id}/file` },
    { label: "Rename", onSelect: () => setOpenDialog("rename") },
    { label: "Delete", onSelect: () => setOpenDialog("delete"), isDanger: true },
  ];
  if (document.status === "ready") {
    items.unshift({ label: "Start a chat", onSelect: () => router.push(`/chat?document=${document.id}`) });
  }

  return (
    <>
      <Menu label={`Actions for ${document.name}`} items={items} />

      <RenameDialog
        open={openDialog === "rename"}
        onClose={() => setOpenDialog(null)}
        title="Rename document"
        currentName={document.name}
        onRename={handleRename}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onClose={() => setOpenDialog(null)}
        title="Delete this document?"
        confirmLabel="Delete"
        onConfirm={handleDelete}
      >
        <span className="font-medium wrap-anywhere text-foreground">{document.name}</span> and its text will be
        deleted. This can&apos;t be undone.
      </ConfirmDialog>
    </>
  );
}
