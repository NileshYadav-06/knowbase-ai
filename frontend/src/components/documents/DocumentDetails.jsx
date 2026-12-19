"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { DocumentActions } from "@/components/documents/DocumentActions";
import { PagePreview } from "@/components/documents/PagePreview";
import { RetryButton } from "@/components/documents/RetryButton";
import { StatusBadge } from "@/components/documents/StatusBadge";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatDate, formatFileSize } from "@/lib/format";
import { usePolling } from "@/lib/usePolling";

export function DocumentDetails({ documentId, initialPage }) {
  const router = useRouter();
  const [document, setDocument] = useState(null);
  const [error, setError] = useState(null);

  const loadDocument = useCallback(async () => {
    try {
      const data = await api.get(`/documents/${encodeURIComponent(documentId)}`);
      setDocument(data.document);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, [documentId]);

  useEffect(() => {
    loadDocument();
  }, [loadDocument]);

  const isProcessing = document?.status === "processing";
  usePolling(isProcessing && !error, loadDocument);

  if (error?.status === 404) {
    return (
      <EmptyState
        icon="file"
        title="This document doesn't exist"
        text="It may have been deleted, or the address is wrong."
      >
        <Button href="/documents">Go to documents</Button>
      </EmptyState>
    );
  }
  if (error) {
    return <ErrorState title="This document can't be shown" text={error.message} onRetry={loadDocument} />;
  }
  if (!document) {
    return <Spinner label="Loading document" />;
  }

  const details = [
    { label: "Status", value: <StatusBadge status={document.status} /> },
    { label: "Size", value: formatFileSize(document.sizeBytes) },
    { label: "Pages", value: document.pageCount ?? "Not counted yet" },
    { label: "Added", value: formatDate(document.createdAt) },
    { label: "Original file", value: document.originalFilename },
  ];

  return (
    <>
      <PageHeader title={document.name}>
        {document.status === "ready" && <Button href={`/chat?document=${document.id}`}>Start a chat</Button>}
        {/* prefetch={false}: don't download the PDF before someone clicks */}
        <Button href={`/api/documents/${document.id}/file`} target="_blank" prefetch={false} variant="secondary">
          Open PDF
        </Button>
        <DocumentActions
          document={document}
          onRenamed={setDocument}
          onDeleted={() => router.replace("/documents")}
        />
      </PageHeader>

      {document.errorMessage && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-sm bg-danger-soft px-4 py-3">
          <p role="alert" className="text-sm text-danger">
            {document.errorMessage}
          </p>
          {document.status === "failed" && <RetryButton documentId={document.id} onRetried={setDocument} />}
        </div>
      )}

      {isProcessing && (
        <p role="status" className="mb-6 rounded-sm bg-primary-soft px-4 py-3 text-sm">
          The text is being read. This page updates by itself when it is ready.
        </p>
      )}

      <dl className="grid gap-x-8 gap-y-6 rounded-md border border-border bg-surface p-6 sm:grid-cols-3">
        {details.map((detail) => (
          <div key={detail.label} className="min-w-0">
            <dt className="text-sm text-muted">{detail.label}</dt>
            <dd className="mt-1 wrap-anywhere">{detail.value}</dd>
          </div>
        ))}
      </dl>

      {document.status === "ready" && (
        <PagePreview documentId={document.id} pageCount={document.pageCount} initialPage={initialPage} />
      )}
    </>
  );
}
