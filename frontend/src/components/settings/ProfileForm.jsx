"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export function ProfileForm() {
  const { user, updateUser } = useAuth();
  const showToast = useToast();
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name");

    setError(null);
    setIsSaving(true);
    try {
      const data = await api.patch("/users/me", { name });
      updateUser(data.user);
      showToast("Name saved");
    } catch (err) {
      setError(err);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="text-lg font-semibold">
        Profile
      </h2>
      <form onSubmit={handleSubmit} noValidate className="mt-4 max-w-md space-y-4">
        <TextField
          label="Name"
          name="name"
          defaultValue={user.name}
          autoComplete="name"
          error={error && (error.fields.name || error.message)}
        />
        <div>
          <p className="text-sm font-medium">Email</p>
          <p className="mt-1.5 wrap-anywhere text-muted">{user.email}</p>
        </div>
        <Button type="submit" disabled={isSaving}>
          Save name
        </Button>
      </form>
    </section>
  );
}
