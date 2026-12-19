"use client";

import { useEffect, useRef, useState } from "react";
import { HighlightedText } from "@/components/chat/HighlightedText";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { joinBrokenLines } from "@/lib/format";

// The page behind a source, with the sentence that supports the answer marked.
export function SourcePanel({ source }) {
  const [page, setPage] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const scrollRef = useRef(null);

  const { documentId, pageNumber } = source;

  useEffect(() => {
    let isOutdated = false;

    async function loadPage() {
      try {
        const data = await api.get(`/documents/${documentId}/pages/${pageNumber}`);
        if (!isOutdated) {
          setPage(data.page);
          setError(null);
        }
      } catch (err) {
        if (!isOutdated) {
          setError(err);
        }
      }
    }

    loadPage();
    return () => {
      isOutdated = true;
    };
  }, [documentId, pageNumber, reloadCount]);

  // On a long page, scroll the marked sentence into view.
  // Only this panel moves, not the chat behind it.
  useEffect(() => {
    const mark = scrollRef.current?.querySelector("mark");
    if (mark) {
      scrollRef.current.scrollTop = mark.offsetTop - scrollRef.current.clientHeight / 3;
    }
  }, [page]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-4 sm:px-6">
        {error && (
          <ErrorState
            title="This page can't be shown"
            text={error.status === 404 ? "The document may have been deleted." : error.message}
            onRetry={() => setReloadCount((count) => count + 1)}
          />
        )}
        {!error && !page && <Spinner label="Loading page" />}
        {!error && page && (
          <article className="rounded-sm border border-border bg-surface px-6 py-7 font-serif shadow-card">
            <div className="flex justify-between gap-4 text-sm text-muted">
              <span className="min-w-0 truncate">{source.documentName}</span>
              <span className="shrink-0">Page {pageNumber}</span>
            </div>
            <p className="mt-6 leading-loose wrap-anywhere whitespace-pre-line">
              <HighlightedText text={joinBrokenLines(page.text)} excerpt={source.excerpt} />
            </p>
          </article>
        )}
      </div>
      <div className="border-t border-border px-4 py-3 sm:px-6">
        <Button href={`/documents/${documentId}?page=${pageNumber}`} variant="secondary" className="w-full">
          Open document at page {pageNumber}
        </Button>
      </div>
    </div>
  );
}
