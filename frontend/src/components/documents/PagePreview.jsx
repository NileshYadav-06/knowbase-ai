"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { joinBrokenLines } from "@/lib/format";

// Shows the text we read from one page of a document.
// A link like /documents/<id>?page=12 opens it at page 12. Citations will use that.
export function PagePreview({ documentId, pageCount, initialPage }) {
  const [pageNumber, setPageNumber] = useState(Math.min(Math.max(initialPage, 1), pageCount));
  // The page we got from the server: { pageNumber, text }
  const [page, setPage] = useState(null);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Ignore the answer if the user has already moved to another page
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

  function goToPage(number) {
    setPageNumber(number);
    // Keep the address up to date, so a refresh opens the same page
    window.history.replaceState(null, "", `?page=${number}`);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const number = Number(new FormData(event.currentTarget).get("page"));
    if (Number.isInteger(number) && number >= 1 && number <= pageCount) {
      goToPage(number);
    }
  }

  function renderPage() {
    if (error) {
      return (
        <ErrorState
          title="This page can't be shown"
          text={error.message}
          onRetry={() => setReloadCount((count) => count + 1)}
        />
      );
    }
    if (!page) {
      return <Spinner label="Loading page" />;
    }
    return (
      <article
        aria-live="polite"
        className="min-h-96 rounded-sm border border-border bg-surface px-6 py-8 font-serif shadow-card sm:px-12 sm:py-12"
      >
        <p className="text-sm text-muted">Page {page.pageNumber}</p>
        {page.text ? (
          // whitespace-pre-line keeps the other line breaks of the document
          <p className="mt-6 leading-relaxed wrap-anywhere whitespace-pre-line">{joinBrokenLines(page.text)}</p>
        ) : (
          <p className="mt-6 text-muted">This page has no readable text. Open the PDF to see it.</p>
        )}
      </article>
    );
  }

  return (
    <section aria-label="Text of the document" className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Text</h2>
        <div className="flex items-center gap-2 text-sm sm:gap-3">
          <Button variant="secondary" disabled={pageNumber === 1} onClick={() => goToPage(pageNumber - 1)}>
            Previous
          </Button>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <label htmlFor="page">Page</label>
            {/* The key puts the new number in the field after Previous or Next */}
            <input
              key={pageNumber}
              id="page"
              name="page"
              type="number"
              min="1"
              max={pageCount}
              defaultValue={pageNumber}
              className="h-11 w-16 rounded-sm border border-border-strong bg-surface px-2 text-center text-base sm:text-sm"
            />
            <span className="text-muted">of {pageCount}</span>
          </form>
          <Button variant="secondary" disabled={pageNumber === pageCount} onClick={() => goToPage(pageNumber + 1)}>
            Next
          </Button>
        </div>
      </div>
      {renderPage()}
    </section>
  );
}
