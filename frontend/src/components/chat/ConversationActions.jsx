"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Menu } from "@/components/ui/Menu";
import { RenameDialog } from "@/components/ui/RenameDialog";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { useConversations } from "@/lib/conversations-context";

// The "⋯" menu of one chat, with its rename and delete windows
export function ConversationActions({ conversationId, title, onRenamed }) {
  const router = useRouter();
  const showToast = useToast();
  const { reloadConversations } = useConversations();
  const [openDialog, setOpenDialog] = useState(null);

  async function handleRename(newTitle) {
    const data = await api.patch(`/conversations/${conversationId}`, { title: newTitle });
    showToast("Chat renamed");
    onRenamed(data.conversation.title);
    reloadConversations();
  }

  async function handleDelete() {
    await api.delete(`/conversations/${conversationId}`);
    showToast("Chat deleted");
    reloadConversations();
    router.replace("/chat");
  }

  return (
    <>
      <Menu
        label="Actions for this chat"
        items={[
          { label: "Rename", onSelect: () => setOpenDialog("rename") },
          { label: "Delete", onSelect: () => setOpenDialog("delete"), isDanger: true },
        ]}
      />
      <RenameDialog
        open={openDialog === "rename"}
        onClose={() => setOpenDialog(null)}
        title="Rename chat"
        currentName={title}
        onRename={handleRename}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onClose={() => setOpenDialog(null)}
        title="Delete this chat?"
        confirmLabel="Delete"
        onConfirm={handleDelete}
      >
        All questions and answers in <span className="font-medium wrap-anywhere text-foreground">{title}</span>{" "}
        will be deleted. Your documents stay. This can&apos;t be undone.
      </ConfirmDialog>
    </>
  );
}
