"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/documents/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { usePolling } from "@/lib/usePolling";

export function RecentDocuments() {
  const [documents, setDocuments] = useState(null);
  const [error, setError] = useState(null);

  const loadDocuments = useCallback(async () => {
    try {
      // The newest documents come first
      const data = await api.get("/documents");
      setDocuments(data.documents.slice(0, 5));
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const isProcessing = documents?.some((document) => document.status === "processing");
  usePolling(isProcessing && !error, loadDocuments);

  if (error) {
    return <ErrorState title="Your documents can't be shown" text={error.message} onRetry={loadDocuments} />;
  }
  if (!documents) {
    return <Spinner label="Loading documents" />;
  }
  if (documents.length === 0) {
    return (
      <EmptyState
        icon="file"
        title="Add your first document"
        text="Upload a PDF with readable text, such as lecture notes, a manual or a report. When it is ready, ask a question and open the page behind the answer."
      />
    );
  }

  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">Recent documents</h2>
        <Link href="/documents" className="rounded-sm text-sm font-medium text-primary hover:text-primary-hover">
          View all
        </Link>
      </div>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {documents.map((document) => (
          <li key={document.id} className="flex items-center gap-4 py-3">
            <Link
              href={`/documents/${document.id}`}
              title={document.name}
              className="min-w-0 flex-1 truncate rounded-sm font-medium hover:text-primary"
            >
              {document.name}
            </Link>
            <span className="hidden text-sm text-muted sm:inline">{formatDate(document.createdAt)}</span>
            <StatusBadge status={document.status} />
          </li>
        ))}
      </ul>
    </section>
  );
}
