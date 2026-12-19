"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth-context";

export function DashboardHeader() {
  const { user } = useAuth();

  return (
    <PageHeader title={`Welcome, ${user.name}`}>
      <Button href="/documents">Upload a PDF</Button>
      <Button href="/chat" variant="secondary">
        Start a chat
      </Button>
    </PageHeader>
  );
}
