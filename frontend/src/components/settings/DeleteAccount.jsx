"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export function DeleteAccount() {
  const { forgetUser } = useAuth();
  const showToast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function close() {
    setIsOpen(false);
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const currentPassword = new FormData(event.currentTarget).get("currentPassword");

    setError(null);
    setIsDeleting(true);
    try {
      await api.delete("/users/me", { currentPassword });
      showToast("Your account is deleted");
      // Without a user, the private pages go to the login page
      forgetUser();
    } catch (err) {
      setError(err);
      setIsDeleting(false);
    }
  }

  const fieldError = error?.fields.currentPassword;

  return (
    <section aria-labelledby="delete-heading" className="max-w-prose">
      <h2 id="delete-heading" className="text-lg font-semibold">
        Delete account
      </h2>
      <p className="mt-2 text-muted">
        This deletes your account, your documents and your chats. It can&apos;t be undone.
      </p>
      <Button variant="danger" onClick={() => setIsOpen(true)} className="mt-4">
        Delete account
      </Button>

      <Dialog open={isOpen} onClose={close} title="Delete your account?">
        <p className="mt-2 text-muted">
          All your documents, chats and settings will be deleted for good. Enter your password to confirm.
        </p>
        <form method="post" onSubmit={handleSubmit} noValidate className="mt-4">
          <TextField
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            error={fieldError}
          />
          {error && !fieldError && (
            <p role="alert" className="mt-4 rounded-sm bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {error.message}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={isDeleting}>
              {isDeleting ? "Deleting…" : "Delete account"}
            </Button>
          </div>
        </form>
      </Dialog>
    </section>
  );
}
