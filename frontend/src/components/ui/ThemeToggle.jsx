"use client";

import { Icon } from "@/components/ui/Icon";
import { toggleTheme } from "@/lib/theme";

// One click switches between light and dark.
// Both icons are always there and CSS shows the right one. So the button is
// correct from the first moment, even before any JavaScript has loaded.
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-primary-soft"
    >
      <span className="dark:hidden">
        <Icon name="moon" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
      <span className="hidden dark:inline">
        <Icon name="sun" />
        <span className="sr-only">Switch to light theme</span>
      </span>
    </button>
  );
}
