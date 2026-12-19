"use client";

import { useState } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";

const fields = [
  { name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" },
  {
    name: "newPassword",
    label: "New password",
    type: "password",
    autoComplete: "new-password",
    hint: "At least 8 characters",
  },
  { name: "confirmPassword", label: "Confirm new password", type: "password", autoComplete: "new-password" },
];

export function PasswordForm() {
  const showToast = useToast();
  // A new key makes React build a fresh, empty form after each success
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(values) {
    await api.post("/users/me/password", values);
    showToast("Password changed. Other browsers are logged out");
    setFormKey((key) => key + 1);
  }

  return (
    <section aria-labelledby="password-heading" className="max-w-md">
      <h2 id="password-heading" className="text-lg font-semibold">
        Change password
      </h2>
      <AuthForm
        key={formKey}
        fields={fields}
        submitLabel="Change password"
        busyLabel="Changing password…"
        onSubmit={handleSubmit}
      />
    </section>
  );
}
