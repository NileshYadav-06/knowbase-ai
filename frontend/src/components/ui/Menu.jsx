"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

// A "⋯" button that opens a short list of actions.
// items: [{ label, onSelect }] or [{ label, href }] for links that open in a new tab
export function Menu({ label, items }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);

  function handleKeyDown(event) {
    if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      buttonRef.current.focus();
    }
  }

  // Close when the focus moves to something outside the menu,
  // which also happens when the user clicks somewhere else
  function handleBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  function handleSelect(item) {
    setIsOpen(false);
    // Move the focus back first, so a dialog can return it here when it closes
    buttonRef.current.focus();
    item.onSelect?.();
  }

  const itemClasses = "flex h-11 w-full items-center rounded-sm px-3 text-left text-sm whitespace-nowrap hover:bg-primary-soft";

  return (
    <div className="relative inline-block" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex size-11 items-center justify-center rounded-sm hover:bg-primary-soft"
      >
        <Icon name="more" />
      </button>

      {isOpen && (
        <ul className="animate-arrive absolute top-full right-0 z-10 min-w-40 [--from:0_-8px] rounded-md border border-border bg-surface p-1.5 shadow-popover">
          {items.map((item) => (
            <li key={item.label}>
              {item.href ? (
                <a href={item.href} target="_blank" onClick={() => handleSelect(item)} className={itemClasses}>
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`${itemClasses} ${item.isDanger ? "text-danger" : ""}`}
                >
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
