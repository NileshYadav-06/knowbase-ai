"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Composer } from "@/components/chat/Composer";
import { GeminiNotice } from "@/components/chat/GeminiNotice";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { useConversations } from "@/lib/conversations-context";

// The server sends documents in pages, but the list to choose from needs all of them
async function loadReadyDocuments() {
  const documents = [];
  let page = 1;
  let pageCount = 1;
  while (page <= pageCount) {
    const data = await api.get(`/documents?status=ready&sort=name&page=${page}`);
    documents.push(...data.documents);
    pageCount = data.pageCount;
    page += 1;
  }
  return documents;
}

// Choose what to ask about and write the first question.
// initialDocumentId comes from a "Start a chat" link of one document.
export function NewChat({ initialDocumentId }) {
  const router = useRouter();
  const { reloadConversations, setFirstQuestion } = useConversations();
  const [documents, setDocuments] = useState(null);
  const [loadError, setLoadError] = useState(null);
  // The id of one document, or "" for all documents
  const [scope, setScope] = useState("");
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState("");

  const loadDocuments = useCallback(async () => {
    setLoadError(null);
    try {
      const readyDocuments = await loadReadyDocuments();
      setDocuments(readyDocuments);
      if (readyDocuments.some((document) => document.id === initialDocumentId)) {
        setScope(initialDocumentId);
      }
    } catch (error) {
      setLoadError(error);
    }
  }, [initialDocumentId]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  async function handleAsk(question) {
    setStartError("");
    setIsStarting(true);
    try {
      const body = scope ? { scopeType: "DOCUMENT", documentId: scope } : { scopeType: "ALL" };
      const { conversation } = await api.post("/conversations", body);
      setFirstQuestion(conversation.id, question);
      reloadConversations();
      router.push(`/chat/${conversation.id}`);
    } catch (error) {
      setStartError(`${error.message} Your question was: "${question}"`);
      setIsStarting(false);
    }
  }

  if (loadError) {
    return <ErrorState title="Your documents can't be shown" text={loadError.message} onRetry={loadDocuments} />;
  }
  if (!documents) {
    return <Spinner label="Loading documents" />;
  }
  if (documents.length === 0) {
    return (
      <EmptyState
        icon="chat"
        title="A chat needs a document"
        text="Upload a PDF first. As soon as it is ready, you can ask questions about it here."
      >
        <Button href="/documents">Go to documents</Button>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-2xl flex-col justify-center">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">What do you want to know?</h1>

      <label htmlFor="scope" className="mt-8 block text-sm font-medium">
        Look in
      </label>
      <select
        id="scope"
        value={scope}
        onChange={(event) => setScope(event.target.value)}
        className="mt-1.5 h-11 w-full truncate rounded-sm border border-border-strong bg-surface px-3 text-base sm:text-sm"
      >
        <option value="">All my documents ({documents.length})</option>
        {documents.map((document) => (
          <option key={document.id} value={document.id}>
            {document.name}
          </option>
        ))}
      </select>

      <div className="mt-4">
        <Composer onAsk={handleAsk} isBusy={isStarting} autoFocus />
      </div>
      {startError && (
        <p role="alert" className="mt-3 rounded-sm bg-danger-soft px-3 py-2.5 text-sm wrap-anywhere text-danger">
          {startError}
        </p>
      )}
      <div className="mt-4">
        <GeminiNotice />
      </div>
    </div>
  );
}
