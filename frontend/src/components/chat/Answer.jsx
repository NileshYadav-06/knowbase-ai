"use client";

import { AnswerText } from "@/components/chat/AnswerText";
import { useToast } from "@/components/ui/Toast";

const providerNames = {
  gemini: "Answered by Google Gemini",
  ollama: "Answered by the local AI",
};

// "S1" -> "1"
function getNumber(label) {
  return label.slice(1);
}

// The answer as plain text, with its sources as a list below it
function createTextToCopy(message) {
  const answer = message.content.replace(/\[S(\d+)\]/g, "[$1]");
  const sources = message.sources
    .filter((source) => source.isAvailable)
    .map((source) => `[${getNumber(source.label)}] ${source.documentName}, page ${source.pageNumber}`);
  return sources.length > 0 ? `${answer}\n\n${sources.join("\n")}` : answer;
}

// One answer with its sources.
// selectedSource is the source that is open right now, from this or another answer.
export function Answer({ message, selectedSource, onSelectSource }) {
  const showToast = useToast();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(createTextToCopy(message));
      showToast("Answer copied");
    } catch {
      showToast("The answer could not be copied. Select the text and copy it yourself.", "error");
    }
  }

  function renderLabel(label) {
    const source = message.sources.find((item) => item.label === label);
    const number = getNumber(label);

    if (!source?.isAvailable) {
      return <span className="text-sm text-muted"> ({number})</span>;
    }
    const isSelected = source === selectedSource;
    return (
      <button
        type="button"
        onClick={() => onSelectSource(source)}
        aria-pressed={isSelected}
        aria-label={`Source ${number}: ${source.documentName}, page ${source.pageNumber}`}
        // The invisible "after" area makes the small circle easier to tap
        className={`relative mx-0.5 inline-flex size-6 items-center justify-center rounded-full align-text-bottom text-xs font-semibold transition-colors after:absolute after:-inset-2 ${
          isSelected
            ? "bg-evidence text-on-evidence"
            : "bg-primary-soft text-primary-hover hover:bg-evidence hover:text-on-evidence"
        }`}
      >
        {number}
      </button>
    );
  }

  return (
    <div className="animate-arrive">
      <AnswerText content={message.content} renderLabel={renderLabel} />

      {message.sources.length > 0 && (
        <ul aria-label="Sources" className="mt-5 space-y-1 border-l-2 border-border pl-2">
          {message.sources.map((source) => (
            <li key={source.label}>
              {source.isAvailable ? (
                <button
                  type="button"
                  onClick={() => onSelectSource(source)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-sm hover:bg-primary-soft ${
                    source === selectedSource ? "bg-primary-soft" : ""
                  }`}
                >
                  <span className="font-semibold">{getNumber(source.label)}</span>
                  <span className="min-w-0 truncate">{source.documentName}</span>
                  <span className="shrink-0 text-muted">page {source.pageNumber}</span>
                </button>
              ) : (
                <p className="flex min-h-11 items-center gap-3 px-3 text-sm text-muted">
                  <span className="font-semibold">{getNumber(source.label)}</span>
                  This source was deleted
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 text-sm text-muted">
        {providerNames[message.provider] && <span title={message.model}>{providerNames[message.provider]}</span>}
        <button
          type="button"
          onClick={handleCopy}
          className="-mx-2 h-11 rounded-sm px-2 font-medium text-primary hover:text-primary-hover"
        >
          Copy
        </button>
      </div>
    </div>
  );
}
