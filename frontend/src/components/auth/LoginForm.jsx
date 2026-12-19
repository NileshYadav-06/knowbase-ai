"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { useAuth } from "@/lib/auth-context";

// autoComplete helps password managers fill in the right values
const fields = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

export function LoginForm() {
  const { login } = useAuth();

  return <AuthForm fields={fields} submitLabel="Log in" busyLabel="Logging in…" onSubmit={login} />;
}
