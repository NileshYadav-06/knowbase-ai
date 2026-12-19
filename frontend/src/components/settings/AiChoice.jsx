"use client";

import { useState } from "react";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useApiData } from "@/lib/useApiData";

// Lets the user decide whether anything may be sent to Google.
// The server checks this choice again for every question.
export function AiChoice() {
  const { user, updateUser } = useAuth();
  const showToast = useToast();
  const { data, error, reload } = useApiData("/settings/ai");
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(event) {
    const cloudAiEnabled = event.target.value === "gemini";
    setIsSaving(true);
    try {
      const result = await api.patch("/users/me", { cloudAiEnabled });
      updateUser(result.user);
      showToast(cloudAiEnabled ? "Gemini is on" : "Only the local AI is used now");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsSaving(false);
    }
  }

  if (error) {
    return <ErrorState title="The AI settings can't be shown" text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Spinner label="Loading AI settings" />;
  }

  const options = [
    {
      value: "gemini",
      label: "Google Gemini",
      text: data.isGeminiConfigured
        ? "Better and faster answers. Your question and the matching passages are sent to Google, which may use and read them. If Gemini is busy, the local AI takes over."
        : "Not set up on this server, so the local AI is used.",
      isDisabled: !data.isGeminiConfigured,
    },
    {
      value: "ollama",
      label: "Only the local AI",
      text: "Nothing leaves the computer that runs Knowbase AI. Best for private documents, but the answers are simpler and can take longer.",
    },
  ];
  const selected = user.cloudAiEnabled && data.isGeminiConfigured ? "gemini" : "ollama";

  return (
    <fieldset disabled={isSaving}>
      <legend className="text-lg font-semibold">Who writes your answers?</legend>
      <div className="mt-4 space-y-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex gap-4 rounded-md border bg-surface p-4 ${
              selected === option.value ? "border-primary" : "border-border"
            } ${option.isDisabled ? "opacity-60" : "cursor-pointer"}`}
          >
            <input
              type="radio"
              name="ai"
              value={option.value}
              checked={selected === option.value}
              disabled={option.isDisabled}
              onChange={handleChange}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>
              <span className="block font-medium">{option.label}</span>
              <span className="mt-1 block text-sm text-muted">{option.text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
