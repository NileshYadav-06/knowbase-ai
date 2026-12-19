"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/lib/auth-context";

const sections = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#use-cases", label: "Use cases" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const { user } = useAuth();
  const [menuIsOpen, setMenuIsOpen] = useState(false);

  // People who are already logged in don't need the sign-up buttons
  const accountButtons = user ? (
    <Button href="/dashboard" shape="pill">Open dashboard</Button>
  ) : (
    <>
      <Button href="/login" variant="secondary" shape="pill">
        Log in
      </Button>
      <Button href="/register" shape="pill">Get started</Button>
    </>
  );

  return (
    <header className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6">
      <Logo />

      <nav aria-label="Sections" className="hidden gap-7 text-sm font-medium lg:flex">
        {sections.map((section) => (
          <a key={section.href} href={section.href} className="rounded-sm py-2 hover:text-primary">
            {section.label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-1 lg:gap-3">
        <ThemeToggle />
        <div className="hidden gap-3 lg:flex">{accountButtons}</div>
        <button
          type="button"
          onClick={() => setMenuIsOpen(true)}
          aria-label="Open menu"
          className="-mr-2 flex size-11 items-center justify-center rounded-sm hover:bg-primary-soft lg:hidden"
        >
          <Icon name="menu" />
        </button>
      </div>

      <Drawer open={menuIsOpen} onClose={() => setMenuIsOpen(false)} label="Menu">
        <nav aria-label="Sections" className="px-3">
          {sections.map((section) => (
            <a
              key={section.href}
              href={section.href}
              onClick={() => setMenuIsOpen(false)}
              className="flex h-11 items-center rounded-sm px-3 font-medium hover:bg-background"
            >
              {section.label}
            </a>
          ))}
        </nav>
        <div className="mt-4 grid gap-3 px-6">{accountButtons}</div>
      </Drawer>
    </header>
  );
}
