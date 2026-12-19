"use client";

import { useSyncExternalStore } from "react";

// How the theme works:
// - globals.css has a light and a dark value for every color. Without a
//   choice, the browser follows the theme of the device.
// - A choice is written on the page as <html data-theme="dark"> and saved in
//   the browser, so layout.jsx can set it again before the next page is shown.

function getTheme() {
  return document.documentElement.dataset.theme ?? "system";
}

// theme is "system", "light" or "dark"
export function setTheme(theme) {
  if (theme === "system") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }

  try {
    if (theme === "system") {
      localStorage.removeItem("theme");
    } else {
      localStorage.setItem("theme", theme);
    }
  } catch {
    // Some browsers block saving. Then the choice lasts until the next reload.
  }
  window.dispatchEvent(new Event("themechange"));
}

// Switches to the other theme. If that is the theme of the device anyway, we
// go back to "system", so the page follows the device again.
export function toggleTheme() {
  const deviceTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const currentTheme = getTheme() === "system" ? deviceTheme : getTheme();
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  setTheme(newTheme === deviceTheme ? "system" : newTheme);
}

function subscribe(onChange) {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
}

// The current choice, for the settings page. The server can't know it and
// starts with "system".
export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, () => "system");
}
