"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { SidebarContent } from "@/components/layout/SidebarContent";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";

// The frame around every logged-in page.
// Phones get a top bar with a menu button. From tablet size (md) upwards
// the sidebar is always visible, and it gets wider on desktop (lg).
export function AppShell({ children }) {
  const [menuIsOpen, setMenuIsOpen] = useState(false);
  // The chat uses the full width and height, all other pages a centered column
  const isChat = usePathname().startsWith("/chat");

  function closeMenu() {
    setMenuIsOpen(false);
  }

  return (
    <div className="min-h-dvh md:flex">
      {/* Hidden until a keyboard user presses Tab, then it lets them jump over the menu */}
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="flex items-center justify-between border-b border-border bg-surface py-1.5 pr-2 pl-4 md:hidden">
        <Logo href="/dashboard" />
        <button
          type="button"
          onClick={() => setMenuIsOpen(true)}
          aria-label="Open menu"
          className="flex size-11 items-center justify-center rounded-sm hover:bg-primary-soft"
        >
          <Icon name="menu" />
        </button>
      </header>

      <Drawer open={menuIsOpen} onClose={closeMenu} label="Menu">
        <SidebarContent onNavigate={closeMenu} />
      </Drawer>

      <aside className="sticky top-0 hidden h-dvh w-52 shrink-0 flex-col border-r border-border bg-surface md:flex lg:w-64">
        <div className="px-5 pt-5 pb-3">
          <Logo href="/dashboard" />
        </div>
        <SidebarContent />
      </aside>

      {/* min-w-0 stops long text from pushing the page wider than the screen */}
      <main id="content" tabIndex={-1} className={`min-w-0 flex-1 outline-none ${isChat ? "" : "px-4 py-6 sm:px-8 sm:py-10"}`}>
        {isChat ? children : <div className="mx-auto max-w-4xl">{children}</div>}
      </main>
    </div>
  );
}
