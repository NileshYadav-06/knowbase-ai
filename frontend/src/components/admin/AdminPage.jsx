"use client";

import { AccountTable } from "@/components/admin/AccountTable";
import { UsageNumbers } from "@/components/admin/UsageNumbers";
import { PageHeader } from "@/components/layout/PageHeader";
import { SystemStatus } from "@/components/settings/SystemStatus";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/lib/auth-context";

// For the person who runs the app. This check only decides what to show.
// The data itself is protected on the server (requireAdmin).
export function AdminPage() {
  const { user } = useAuth();

  if (user.role !== "ADMIN") {
    return (
      <EmptyState
        icon="shield"
        title="This page is for the administrator"
        text="Your account doesn't have access to it."
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Admin"
        text="How the app is doing. Names of documents, questions and answers are never shown here."
      />
      <div className="space-y-12">
        <SystemStatus title="Is everything working?" path="/admin/status" />
        <UsageNumbers />
        <AccountTable />
      </div>
    </>
  );
}
