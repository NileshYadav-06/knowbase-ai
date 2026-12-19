"use client";

import { Icon } from "@/components/ui/Icon";
import { useDialog } from "@/components/ui/useDialog";

// A panel that slides over the page from the left, used for mobile menus.
export function Drawer({ open, onClose, label, children }) {
  const dialogRef = useDialog(open);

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
