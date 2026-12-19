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

  let ollamaHelp = "";
  if (status.ollama !== "ok") {
    ollamaHelp = "Start Ollama on the computer that runs the app. Without it, no PDF can be read and no question answered.";
  } else if (missing.length > 0) {
    ollamaHelp = `Download what is missing: ${missing.map((model) => `ollama pull ${model}`).join(", ")}`;
  }

  const geminiTexts = {
    ok: { state: "Working", help: `Writes the answers with ${status.geminiModel}.` },
    failing: {
      state: "Not working",
      help: "The key may be wrong, or Google can't be reached. The local AI answers instead.",
    },
    "not-configured": { state: "Turned off", help: "No key is set. The local AI writes all answers." },
  };
  const gemini = geminiTexts[status.gemini];

  return [
    {
      name: "Database",
      isOk: status.database === "ok",
      state: status.database === "ok" ? "Working" : "Not working",
      help: status.database === "ok" ? "" : "Start it with: npm --prefix backend run db:start",
    },
    { name: "Local AI (Ollama)", isOk: ollamaIsOk, state: ollamaIsOk ? "Working" : "Not working", help: ollamaHelp },
    { name: "Google Gemini", isOk: status.gemini !== "failing", state: gemini.state, help: gemini.help },
  ];
}

export function SystemStatus() {
  const { data, error, reload } = useApiData("/admin/status");

  return (
    <section aria-labelledby="status-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="status-heading" className="text-lg font-semibold">
          Is everything working?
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
              <li key={part.name} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_8rem_1fr]">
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
