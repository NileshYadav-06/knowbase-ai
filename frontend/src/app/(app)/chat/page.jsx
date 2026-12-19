import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "New chat" };

// Phase 8 adds the chat here.
export default function ChatPage() {
  return (
    <>
      <PageHeader title="New chat" />
      <EmptyState
        icon="chat"
        title="A chat needs a document"
        text="Chat is still being built. You will choose one document or all of them, ask a question, and get an answer with its sources."
      />
    </>
  );
}
