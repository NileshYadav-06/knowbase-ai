"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/lib/auth-context";

// The centered card around the login and register pages.
// (A folder name in brackets, like (auth), does not appear in the URL.)
export default function AuthLayout({ children }) {
  const { user } = useAuth();
  const router = useRouter();

  // Runs after a successful login or sign-up, and also when
  // someone who is already logged in opens this page
  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Logo />
      <div className="mt-6 w-full max-w-md animate-arrive rounded-lg border border-border bg-surface p-6 shadow-card sm:p-8">
        {children}
      </div>
    </main>
  );
}
