"use client";

import { Icon } from "@/components/ui/Icon";
import { useDialog, useDialogContent } from "@/components/ui/useDialog";

const sides = {
  // For menus. --away: comes from the left edge, see globals.css
  left: "[--away:-100%_0] w-72 max-w-[85vw]",
  // For content that needs room to read
  right: "[--away:100%_0] ml-auto w-full max-w-lg",
};

// A panel over the page, at the left or right edge of the screen.
export function Drawer({ open, onClose, label, side = "left", children }) {
  const dialogRef = useDialog(open);
  const content = useDialogContent(open, children);

  // React also tells us when a window inside the drawer closes, e.g. "Log out?".
  // The drawer must stay open then.
  function handleClose(event) {
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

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
      onClose={handleClose}
      onClick={handleClick}
      className={`m-0 h-dvh max-h-none bg-surface text-foreground shadow-popover backdrop:bg-backdrop ${sides[side]}`}
    >
      <div className="flex h-full flex-col">
        <div className="flex justify-end px-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${label.toLowerCase()}`}
            className="flex size-11 items-center justify-center rounded-sm hover:bg-primary-soft"
          >
            <Icon name="close" />
          </button>
        </div>
        {content}
      </div>
    </dialog>
  );
}
