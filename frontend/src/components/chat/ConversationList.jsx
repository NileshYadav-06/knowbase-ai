"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useConversations } from "@/lib/conversations-context";

// The chat history in the sidebar, newest first
export function ConversationList({ onNavigate }) {
  const pathname = usePathname();
  const showToast = useToast();
  const { conversations, status, hasOlder, reloadConversations, loadOlderConversations } = useConversations();
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);

  async function handleOlder() {
    setIsLoadingOlder(true);
    try {
      await loadOlderConversations();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setIsLoadingOlder(false);
    }
  }

  const buttonClasses = "h-11 w-full rounded-sm px-3 text-left text-sm text-muted hover:bg-background";

  if (status === "error") {
    return (
      <button type="button" onClick={reloadConversations} className={`mt-6 ${buttonClasses}`}>
        Chats can&apos;t be shown. Try again
      </button>
    );
  }
  if (conversations.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="chats-heading" className="mt-6">
      <h2 id="chats-heading" className="px-3 pb-1 text-sm font-medium text-muted">
        Your chats
      </h2>
      <ul>
        {conversations.map((conversation) => {
          const href = `/chat/${conversation.id}`;
          const isCurrent = pathname === href;
          return (
            <li key={conversation.id}>
              <Link
                href={href}
                onClick={onNavigate}
                title={conversation.title}
                aria-current={isCurrent ? "page" : undefined}
                className={`block truncate rounded-sm px-3 py-2.5 text-sm transition-colors ${
                  isCurrent ? "bg-primary-soft font-medium text-primary-hover" : "hover:bg-background"
                }`}
              >
                {conversation.title}
              </Link>
            </li>
          );
        })}
      </ul>
      {hasOlder && (
        <button type="button" onClick={handleOlder} disabled={isLoadingOlder} className={buttonClasses}>
          {isLoadingOlder ? "Loading…" : "Show older chats"}
        </button>
      )}
    </section>
  );
}
