"use client";

import { setTheme, useTheme } from "@/lib/theme";

const options = [
  { value: "system", label: "System", text: "Follows your device" },
  { value: "light", label: "Light", text: "Always light" },
  { value: "dark", label: "Dark", text: "Always dark" },
];

// Saved in this browser only, so a phone and a computer can be different
export function ThemeChoice() {
  const theme = useTheme();

  return (
    <fieldset>
      <legend className="text-lg font-semibold">Theme</legend>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer gap-3 rounded-md border bg-surface p-4 ${
              theme === option.value ? "border-primary" : "border-border"
            }`}
          >
            <input
              type="radio"
              name="theme"
              value={option.value}
              checked={theme === option.value}
              onChange={() => setTheme(option.value)}
              className="mt-1 size-4 shrink-0 accent-primary"
            />
            <span>
              <span className="block font-medium">{option.label}</span>
              <span className="mt-0.5 block text-sm text-muted">{option.text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
