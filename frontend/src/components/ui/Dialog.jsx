"use client";

import { useId } from "react";
import { useDialog } from "@/components/ui/useDialog";

// A small window in the middle of the screen that asks for one thing
export function Dialog({ open, onClose, title, children }) {
  const dialogRef = useDialog(open);
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      // text-left and text-base: don't copy the text style of the place it is used in
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-md bg-surface p-6 text-left text-base text-foreground shadow-popover backdrop:bg-foreground/40"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      {/* Only exists while open, so a form inside always starts fresh */}
      {open && children}
    </dialog>
  );
}
