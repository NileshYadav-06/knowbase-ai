"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";

// A panel that slides over the page from the left, used for mobile menus.
// The browser's own <dialog> element does the hard parts for us: it keeps
// keyboard focus inside, closes with Escape and blocks the page behind it.
export function Drawer({ open, onClose, label, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClick(event) {
    // A click on the dialog itself, not on its content, means
    // the user clicked the dark area outside the panel
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={onClose}
      onClick={handleClick}
      className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-surface text-foreground shadow-popover backdrop:bg-foreground/40"
    >
      <div className="flex h-full flex-col">
        <div className="flex justify-end px-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-11 items-center justify-center rounded-sm hover:bg-primary-soft"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
