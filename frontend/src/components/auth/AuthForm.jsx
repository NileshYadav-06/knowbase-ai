"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

// The shared form behind login, register and changing the password.
// "fields" lists the inputs to show, "onSubmit" receives the typed values.
export function AuthForm({ fields, submitLabel, busyLabel, onSubmit }) {
  const [error, setError] = useState(null);
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setError(null);
    setIsSending(true);
    try {
      // On success the page changes, so the button stays disabled until then
      await onSubmit(values);
    } catch (err) {
      setError(err);
      setIsSending(false);
    }
  }

  return (
    // method="post" matters if someone submits before the page has fully loaded:
    // without it the browser would put the password in the address bar.
    // noValidate: the server checks the fields, so messages look the same everywhere.
    <form method="post" onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      {error && (
        <p role="alert" className="rounded-sm bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {error.message}
        </p>
      )}

      {fields.map((field) => (
        <TextField key={field.name} {...field} error={error?.fields?.[field.name]} />
      ))}

      <Button type="submit" disabled={isSending} className="w-full">
        {isSending ? busyLabel : submitLabel}
      </Button>
    </form>
  );
}
