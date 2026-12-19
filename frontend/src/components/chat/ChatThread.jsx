"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Answer } from "@/components/chat/Answer";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { Composer } from "@/components/chat/Composer";
import { GeminiNotice } from "@/components/chat/GeminiNotice";
import { SourcePanel } from "@/components/chat/SourcePanel";
import { WaitingForAnswer } from "@/components/chat/WaitingForAnswer";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { useConversations } from "@/lib/conversations-context";
import { useIsDesktop } from "@/lib/useIsDesktop";

// One chat: its questions and answers, and the source that is open next to them.
export function ChatThread({ conversationId }) {
  const { reloadConversations, takeFirstQuestion } = useConversations();
  const isDesktop = useIsDesktop();
  const [conversation, setConversation] = useState(null);
  const [loadError, setLoadError] = useState(null);
  // Adding 1 to this number loads the chat again
  const [reloadCount, setReloadCount] = useState(0);
  // Questions and answers that are saved on the server
  const [messages, setMessages] = useState([]);
  // A question without an answer yet: { text, error }. error is null while we wait.
  const [openQuestion, setOpenQuestion] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const lastQuestionRef = useRef(null);

  // Takes over a conversation from the server. If its last question was never
  // answered, it becomes the open question, with a button to try again.
  const showConversation = useCallback((data) => {
    const saved = data.messages;
    const lastMessage = saved.at(-1);
    const isUnanswered = lastMessage?.role === "USER";

    setConversation(data);
    setMessages(isUnanswered ? saved.slice(0, -1) : saved);
    setOpenQuestion(isUnanswered ? { text: lastMessage.content, error: "This question has no answer yet." } : null);
  }, []);

  const ask = useCallback(
    async (text) => {
      setOpenQuestion({ text, error: null });
      try {
        const data = await api.post(`/conversations/${conversationId}/messages`, { content: text });
        setMessages((current) => [...current, data.question, data.answer]);
        setOpenQuestion(null);
        // The chat may have a new title now, and moves to the top of the list
        reloadConversations();
      } catch (error) {
        setOpenQuestion({ text, error: error.message });
      }
    },
    [conversationId, reloadConversations],
  );

  useEffect(() => {
    let isOutdated = false;

    async function loadConversation() {
      try {
        const data = await api.get(`/conversations/${conversationId}`);
        if (isOutdated) {
          return;
        }
        setLoadError(null);
        showConversation(data.conversation);

        // This chat was just created on the "New chat" page
        const firstQuestion = takeFirstQuestion(conversationId);
        if (firstQuestion) {
          ask(firstQuestion);
        }
      } catch (error) {
        if (!isOutdated) {
          setLoadError(error);
        }
      }
    }

    loadConversation();
    return () => {
      isOutdated = true;
    };
  }, [conversationId, reloadCount, ask, showConversation, takeFirstQuestion]);

  // Bring the newest question to the top, so its answer can be read from the start
  useEffect(() => {
    lastQuestionRef.current?.scrollIntoView({ block: "start" });
  }, [messages.length, openQuestion?.text]);

  async function handleRetry() {
    const { text } = openQuestion;
    setOpenQuestion({ text, error: null });
    try {
      // The answer may have arrived after all, for example when only the
      // connection was lost. Asking again would then create a second one.
      const data = await api.get(`/conversations/${conversationId}`);
      const [question, answer] = data.conversation.messages.slice(-2);
      if (answer?.role === "ASSISTANT" && question.content === text) {
        showConversation(data.conversation);
        return;
      }
    } catch (error) {
      setOpenQuestion({ text, error: error.message });
      return;
    }
    await ask(text);
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
        {loadError.status === 404 ? (
          <EmptyState
            icon="chat"
            title="This chat doesn't exist"
            text="It may have been deleted, or the address is wrong."
          >
            <Button href="/chat">Start a new chat</Button>
          </EmptyState>
        ) : (
          <ErrorState
            title="This chat can't be shown"
            text={loadError.message}
            onRetry={() => setReloadCount((count) => count + 1)}
          />
        )}
      </div>
    );
  }
  if (!conversation) {
    return <Spinner label="Loading chat" />;
  }

  const isWaiting = openQuestion !== null && !openQuestion.error;
  const documentWasDeleted = conversation.scopeType === "DOCUMENT" && !conversation.document;
  const lastSavedQuestion = messages.findLast((message) => message.role === "USER");

  return (
    // overflow-x-clip: no scrollbar while the source moves in from the right
    <div className="lg:flex lg:overflow-x-clip">
      {/* 57px is the height of the top bar on phones */}
      <div className="flex min-h-[calc(100dvh-57px)] min-w-0 flex-1 flex-col md:min-h-dvh">
        <ChatHeader
          conversation={conversation}
          onRenamed={(title) => setConversation((current) => ({ ...current, title }))}
        />

        <div className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-8 sm:px-8">
          {messages.map((message) =>
            message.role === "USER" ? (
              <Question
                key={message.id}
                ref={!openQuestion && message === lastSavedQuestion ? lastQuestionRef : null}
                text={message.content}
              />
            ) : (
              <Answer
                key={message.id}
                message={message}
                selectedSource={selectedSource}
                onSelectSource={setSelectedSource}
              />
            ),
          )}

          {openQuestion && <Question ref={lastQuestionRef} text={openQuestion.text} />}
          {isWaiting && <WaitingForAnswer />}
          {openQuestion?.error && !documentWasDeleted && (
            <div className="rounded-sm bg-danger-soft px-4 py-3">
              <p role="alert" className="text-sm text-danger">
                {openQuestion.error}
              </p>
              <Button variant="secondary" onClick={handleRetry} className="mt-3">
                Try again
              </Button>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 border-t border-border bg-background px-4 py-4 sm:px-8">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {documentWasDeleted ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">
                  The document of this chat was deleted, so you can&apos;t ask more questions here.
                </p>
                <Button href="/chat">Start a new chat</Button>
              </div>
            ) : (
              <>
                <Composer onAsk={ask} isBusy={isWaiting} />
                <GeminiNotice />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Next to the chat on a wide screen, in a drawer on smaller ones */}
      {isDesktop && selectedSource && (
        <aside
          aria-label="Source"
          className="sticky top-0 flex h-dvh w-96 animate-arrive [--from:32px_0] shrink-0 flex-col border-l border-border bg-background xl:w-md"
        >
          <div className="flex items-center justify-between py-3 pr-3 pl-6">
            <h2 className="font-semibold">Source</h2>
            <button
              type="button"
              onClick={() => setSelectedSource(null)}
              aria-label="Close source"
              className="flex size-11 items-center justify-center rounded-sm hover:bg-primary-soft"
            >
              <Icon name="close" />
            </button>
          </div>
          <SourcePanel key={getSourceKey(selectedSource)} source={selectedSource} />
        </aside>
      )}
      {!isDesktop && (
        <Drawer open={selectedSource !== null} onClose={() => setSelectedSource(null)} label="Source" side="right">
          {selectedSource && <SourcePanel key={getSourceKey(selectedSource)} source={selectedSource} />}
        </Drawer>
      )}
    </div>
  );
}

// A new key for another source makes the panel start fresh, with the marker animation
function getSourceKey(source) {
  return `${source.documentId} ${source.pageNumber} ${source.excerpt}`;
}

function Question({ text, ref }) {
  return (
    // scroll-mt keeps the question below the sticky header
    <p
      ref={ref}
      className="ml-auto w-fit max-w-[85%] scroll-mt-24 rounded-md bg-primary-soft px-4 py-3 wrap-anywhere whitespace-pre-line"
    >
      <span className="sr-only">Your question: </span>
      {text}
    </p>
  );
}
