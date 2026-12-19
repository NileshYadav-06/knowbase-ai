"use client";

import { useCallback, useEffect, useState } from "react";
import { DocumentTable } from "@/components/documents/DocumentTable";
import { UploadArea } from "@/components/documents/UploadArea";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { formatCount } from "@/lib/format";
import { usePolling } from "@/lib/usePolling";

const startFilters = { search: "", status: "", sort: "newest", page: 1 };
const fieldClasses = "h-11 rounded-sm border border-border-strong bg-surface px-3 text-base sm:text-sm";

export function DocumentLibrary() {
  const [filters, setFilters] = useState(startFilters);
  // The last answer from the server: { documents, total, page, pageCount, maxUploadMb }
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  // Adding 1 to this number loads the list again
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Set to true when the filters change again before the answer arrives.
    // Otherwise a slow old answer could replace a newer one.
    let isOutdated = false;

    async function loadDocuments() {
      const query = new URLSearchParams({ sort: filters.sort, page: filters.page });
      if (filters.search) {
        query.set("search", filters.search);
      }
      if (filters.status) {
        query.set("status", filters.status);
      }

      try {
        const data = await api.get(`/documents?${query}`);
        if (!isOutdated) {
          setResult(data);
          setError(null);
        }
      } catch (err) {
        if (!isOutdated) {
          setError(err);
        }
      }
    }

    // While someone is typing, wait a moment instead of asking after every letter
    const timer = setTimeout(loadDocuments, filters.search ? 250 : 0);
    return () => {
      isOutdated = true;
      clearTimeout(timer);
    };
  }, [filters, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  // Keep checking until every document on this page is finished
  const isProcessing = result?.documents.some((document) => document.status === "processing");
  usePolling(isProcessing && !error, reload);

  // Changing a filter always goes back to the first page
  function changeFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value, page: 1 });
  }

  function handleUploaded() {
    // Show the new document at the top, even if a filter was hiding it
    setFilters(startFilters);
    reload();
  }

  const isFiltering = filters.search !== "" || filters.status !== "";

  function renderList() {
    if (error) {
      return <ErrorState title="Your documents can't be shown" text={error.message} onRetry={reload} />;
    }
    if (!result) {
      return <Spinner label="Loading documents" />;
    }
    if (result.total === 0 && !isFiltering) {
      return (
        <EmptyState
          icon="file"
          title="No documents yet"
          text="Add your first PDF above. Only you can see the documents you upload."
        />
      );
    }
    if (result.total === 0) {
      return (
        <EmptyState icon="search" title="No documents match" text="Try another name or status.">
          <Button variant="secondary" onClick={() => setFilters(startFilters)}>
            Clear filters
          </Button>
        </EmptyState>
      );
    }

    return (
      <>
        <DocumentTable documents={result.documents} onChanged={reload} />
        <div className="mt-4 flex items-center justify-between gap-4 text-sm text-muted">
          <p role="status">{formatCount(result.total, "document")}</p>
          {result.pageCount > 1 && (
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                disabled={result.page === 1}
                onClick={() => setFilters({ ...filters, page: result.page - 1 })}
              >
                Previous
              </Button>
              <span>
                Page {result.page} of {result.pageCount}
              </span>
              <Button
                variant="secondary"
                disabled={result.page === result.pageCount}
                onClick={() => setFilters({ ...filters, page: result.page + 1 })}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <UploadArea maxUploadMb={result?.maxUploadMb} onUploaded={handleUploaded} />

      <div className="mt-8 mb-4 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={changeFilter}
          placeholder="Search by name"
          aria-label="Search by name"
          maxLength={200}
          className={`${fieldClasses} col-span-2 min-w-0 placeholder:text-muted sm:col-span-1`}
        />
        <select
          name="status"
          value={filters.status}
          onChange={changeFilter}
          aria-label="Filter by status"
          className={fieldClasses}
        >
          <option value="">All statuses</option>
          <option value="ready">Ready</option>
          <option value="processing">Processing</option>
          <option value="failed">Failed</option>
        </select>
        <select name="sort" value={filters.sort} onChange={changeFilter} aria-label="Sort" className={fieldClasses}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A to Z</option>
        </select>
      </div>

      {renderList()}
    </>
  );
}
