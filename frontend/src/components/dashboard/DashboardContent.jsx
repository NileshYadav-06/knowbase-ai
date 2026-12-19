"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/documents/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { formatCount, formatDate, formatFileSize } from "@/lib/format";
import { useApiData } from "@/lib/useApiData";
import { usePolling } from "@/lib/usePolling";

export function DashboardContent() {
  const { data, error, reload } = useApiData("/dashboard");

  // Keep the numbers up to date while a document is being read
  usePolling(data?.documents.processing > 0 && !error, reload);

  if (error) {
    return <ErrorState title="Your dashboard can't be shown" text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Spinner label="Loading dashboard" />;
  }

  const { documents, conversationCount, recentDocuments, recentConversations } = data;

  if (documents.total === 0 && conversationCount === 0) {
    return (
      <EmptyState
        icon="file"
        title="Add your first document"
        text="Upload a PDF with readable text, such as lecture notes, a manual or a report. When it is ready, ask a question and open the page behind the answer."
      />
    );
  }

  const numbers = [
    { label: "Documents", value: documents.total },
    { label: "Ready to ask", value: documents.ready },
    { label: "Chats", value: conversationCount },
    { label: "Storage used", value: formatFileSize(documents.storageBytes) },
  ];

  return (
    <div className="space-y-10">
      <div>
        <dl className="grid grid-cols-2 gap-y-6 border-y border-border py-6 sm:grid-cols-4">
          {numbers.map((number) => (
            <div key={number.label}>
              <dt className="text-sm text-muted">{number.label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{number.value}</dd>
            </div>
          ))}
        </dl>
        {documents.processing > 0 && (
          <p role="status" className="mt-4 text-sm text-muted">
            {formatCount(documents.processing, "document")} being read. This page updates by itself.
          </p>
        )}
        {documents.failed > 0 && (
          <p className="mt-4 text-sm text-danger">
            {formatCount(documents.failed, "document")} could not be read.{" "}
            <Link href="/documents" className="rounded-sm font-medium underline">
              See why
            </Link>
          </p>
        )}
      </div>

      {/* "grid-cols-1" lets long titles be cut with "…" instead of widening the page on phones */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <RecentList title="Recent documents" emptyText="No documents yet." allHref="/documents">
          {recentDocuments.map((document) => (
            <RecentItem key={document.id} href={`/documents/${document.id}`} name={document.name}>
              <StatusBadge status={document.status} />
            </RecentItem>
          ))}
        </RecentList>

        {/* All chats are in the sidebar, so this list needs no "View all" */}
        <RecentList title="Recent chats" emptyText="No chats yet.">
          {recentConversations.map((conversation) => (
            <RecentItem key={conversation.id} href={`/chat/${conversation.id}`} name={conversation.title}>
              <span className="shrink-0 text-sm text-muted">{formatDate(conversation.updatedAt)}</span>
            </RecentItem>
          ))}
        </RecentList>
      </div>
    </div>
  );
}

function RecentList({ title, emptyText, allHref, children }) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {allHref && (
          <Link href={allHref} className="rounded-sm text-sm font-medium text-primary hover:text-primary-hover">
            View all
          </Link>
        )}
      </div>
      {children.length > 0 ? (
        <ul className="mt-3 divide-y divide-border border-y border-border">{children}</ul>
      ) : (
        <p className="mt-3 border-y border-border py-3 text-sm text-muted">{emptyText}</p>
      )}
    </section>
  );
}

function RecentItem({ href, name, children }) {
  return (
    <li className="flex items-center gap-4 py-3">
      <Link href={href} title={name} className="min-w-0 flex-1 truncate rounded-sm font-medium hover:text-primary">
        {name}
      </Link>
      {children}
    </li>
  );
}
