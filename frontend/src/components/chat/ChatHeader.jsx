"use client";

import Link from "next/link";
import { ConversationActions } from "@/components/chat/ConversationActions";
import { useConversations } from "@/lib/conversations-context";

// The name of the chat, and where it looks for answers
export function ChatHeader({ conversation, onRenamed }) {
  const { conversations } = useConversations();
  // After the first question the sidebar knows the new title before we do
  const title = conversations.find((item) => item.id === conversation.id)?.title ?? conversation.title;

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background px-4 sm:px-8">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 py-2">
        <div className="min-w-0">
          <h1 className="truncate font-semibold" title={title}>
            {title}
          </h1>
          <p className="truncate text-sm text-muted">
            {conversation.scopeType === "ALL" && "Looks in all your documents"}
            {conversation.scopeType === "DOCUMENT" && !conversation.document && "The document was deleted"}
            {conversation.document && (
              <>
                Looks in{" "}
                <Link
                  href={`/documents/${conversation.document.id}`}
                  className="rounded-sm font-medium text-primary hover:text-primary-hover"
                >
                  {conversation.document.name}
                </Link>
              </>
            )}
          </p>
        </div>
        <ConversationActions conversationId={conversation.id} title={title} onRenamed={onRenamed} />
      </div>
    </header>
  );
}
