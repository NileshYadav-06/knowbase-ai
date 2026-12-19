"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { useAuth } from "@/lib/auth-context";

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    hint: "At least 8 characters",
  },
  { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password" },
];

export function RegisterForm() {
  const { register } = useAuth();

  return (
    <AuthForm fields={fields} submitLabel="Create account" busyLabel="Creating account…" onSubmit={register} />
  );
}
