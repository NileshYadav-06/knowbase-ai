"use client";

import Link from "next/link";
import { DocumentActions } from "@/components/documents/DocumentActions";
import { RetryButton } from "@/components/documents/RetryButton";
import { StatusBadge } from "@/components/documents/StatusBadge";
import { formatCount, formatDate, formatFileSize } from "@/lib/format";

// onChanged is called after a document was renamed, deleted or tried again
export function DocumentTable({ documents, onChanged }) {
  return (
    <table className="w-full table-fixed text-left text-sm">
      <thead className="text-muted">
        <tr className="border-b border-border">
          <th className="py-3 font-medium">Name</th>
          <th className="w-28 py-3 font-medium">Status</th>
          <th className="hidden w-32 py-3 font-medium sm:table-cell">Added</th>
          <th className="w-11">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {documents.map((document) => (
          <tr key={document.id} className="border-b border-border">
            <td className="py-3 pr-4">
              <Link
                href={`/documents/${document.id}`}
                title={document.name}
                className="block truncate rounded-sm text-base font-medium hover:text-primary"
              >
                {document.name}
              </Link>
              <p className="mt-0.5 truncate text-muted">
                PDF, {formatFileSize(document.sizeBytes)}
                {document.pageCount && `, ${formatCount(document.pageCount, "page")}`}
              </p>
              {document.errorMessage && <p className="mt-1 text-danger">{document.errorMessage}</p>}
              {document.status === "failed" && (
                <div className="mt-2">
                  <RetryButton documentId={document.id} onRetried={onChanged} />
                </div>
              )}
            </td>
            <td className="py-3">
              <StatusBadge status={document.status} />
            </td>
            <td className="hidden py-3 text-muted sm:table-cell">{formatDate(document.createdAt)}</td>
            <td className="py-3 text-right">
              <DocumentActions document={document} onRenamed={onChanged} onDeleted={onChanged} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
