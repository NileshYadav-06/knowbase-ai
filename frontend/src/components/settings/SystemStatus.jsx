"use client";

import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { useApiData } from "@/lib/useApiData";

// Turns the answer of the server into one line per part of the app.
// "help" explains what to do if something needs attention.
function describeParts(status) {
  const missing = status.missingModels;
  const ollamaIsOk = status.ollama === "ok" && missing.length === 0;

  let ollamaHelp = "Reads your documents, and answers when Gemini can't.";
  if (status.ollama !== "ok") {
    ollamaHelp =
      "Start Ollama on the computer that runs the app. Without it, no PDF can be read and no question answered.";
  } else if (missing.length > 0) {
    ollamaHelp = `Download what is missing: ${missing.map((model) => `ollama pull ${model}`).join(", ")}`;
  }

  const geminiTexts = {
    ok: { state: "Working", help: `Model: ${status.geminiModel}` },
    failing: {
      state: "Not working",
      help: "The key may be wrong, or Google can't be reached. The local AI answers instead.",
    },
    "not-configured": { state: "Not set up", help: "There is no key on the server. The local AI writes all answers." },
  };
  const gemini = geminiTexts[status.gemini];

  const parts = [
    { name: "Local AI (Ollama)", isOk: ollamaIsOk, state: ollamaIsOk ? "Working" : "Not working", help: ollamaHelp },
    { name: "Google Gemini", isOk: status.gemini !== "failing", state: gemini.state, help: gemini.help },
  ];

  // Only the admin page gets the state of the database
  if (status.database) {
    const databaseIsOk = status.database === "ok";
    parts.unshift({
      name: "Database",
      isOk: databaseIsOk,
      state: databaseIsOk ? "Working" : "Not working",
      help: databaseIsOk ? "" : "Start it with: npm --prefix backend run db:start",
    });
  }
  return parts;
}

// path: where the status comes from ("/admin/status" or "/settings/ai/status")
export function SystemStatus({ title, path }) {
  const { data, error, reload } = useApiData(path);

  return (
    <section aria-labelledby="status-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="status-heading" className="text-lg font-semibold">
          {title}
        </h2>
        <Button variant="secondary" onClick={reload}>
          Check again
        </Button>
      </div>
      <div className="mt-4">
        {error && <ErrorState title="The status can't be shown" text={error.message} onRetry={reload} />}
        {!error && !data && <Spinner label="Checking" />}
        {!error && data && (
          <ul className="divide-y divide-border border-y border-border">
            {describeParts(data).map((part) => (
              <li key={part.name} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[10rem_7rem_1fr]">
                <span className="font-medium">{part.name}</span>
                <span className={`font-medium ${part.isOk ? "text-success" : "text-danger"}`}>{part.state}</span>
                <span className="text-sm text-muted sm:pt-0.5">{part.help}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
