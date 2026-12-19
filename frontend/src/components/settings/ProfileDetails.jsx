"use client";

import { useAuth } from "@/lib/auth-context";

export function ProfileDetails() {
  const { user } = useAuth();

  return (
    <section className="rounded-md border border-border bg-surface p-6">
      <h2 className="text-lg font-semibold">Profile</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-sm text-muted">Name</dt>
          <dd className="mt-0.5 wrap-anywhere">{user.name}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-muted">Email</dt>
          <dd className="mt-0.5 wrap-anywhere">{user.email}</dd>
        </div>
      </dl>
    </section>
  );
}
