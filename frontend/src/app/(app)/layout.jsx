"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth-context";
import { ConversationsProvider } from "@/lib/conversations-context";

// Wraps every page that needs a logged-in user.
export default function AppLayout({ children }) {
  const { user, status, retry } = useAuth();
  const router = useRouter();

  // Logged out, or the session has expired
  useEffect(() => {
    if (status === "ready" && !user) {
      router.replace("/login");
    }
  }, [status, user, router]);

  if (status === "error") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center p-4">
        <ErrorState
          title="The server can't be reached"
          text="Check that the Knowbase AI server is running, then try again."
          onRetry={retry}
        />
      </main>
    );
  }

  // Never show private pages before we know who is logged in
  if (!user) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </main>
    );
  }

  return (
    // The key gives every user a fresh list, so chats never mix between accounts
    <ConversationsProvider key={user.id}>
      <AppShell>{children}</AppShell>
    </ConversationsProvider>
  );
}
