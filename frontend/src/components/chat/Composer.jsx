"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";

// The same limit as in backend/src/schemas/conversation.schemas.js
const MAX_LENGTH = 2000;

// The field for typing a question. Enter sends it, Shift + Enter starts a new line.
export function Composer({ onAsk, isBusy, autoFocus }) {
  const formRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const field = event.currentTarget.elements.question;
    const question = field.value.trim();
    if (!question || isBusy) {
      return;
    }
    field.value = "";
    field.focus();
    onAsk(question);
  }

  function handleKeyDown(event) {
    // While writing Japanese or Chinese, Enter only confirms a word (isComposing)
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      formRef.current.requestSubmit();
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex items-end gap-2 rounded-md border border-border-strong bg-surface p-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary"
    >
      {/* field-sizing-content lets the field grow with the text */}
      <textarea
        name="question"
        rows={1}
        maxLength={MAX_LENGTH}
        autoFocus={autoFocus}
        onKeyDown={handleKeyDown}
        placeholder="Ask a question"
        aria-label="Your question"
        className="field-sizing-content max-h-48 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-base outline-none placeholder:text-muted"
      />
      <Button type="submit" disabled={isBusy}>
        Ask
      </Button>
    </form>
  );
}
