import { useEffect, useRef, useState } from "react";

// A window needs 350 ms to close (see globals.css). We wait a bit longer, so
// its content never disappears before the window does.
const CLOSING_TIME = 450;

// Opens and closes a <dialog> element when "open" changes.
// The browser does the hard parts for us: it keeps keyboard focus inside,
// closes with Escape, blocks the page behind it, and puts the focus
// back where it was afterwards.
export function useDialog(open) {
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

  return dialogRef;
}

// Returns what a window should show. After it was closed, that is still the old
// content for a moment, otherwise we would see an empty window moving away.
// Then the content is removed, so a form inside always starts fresh.
export function useDialogContent(open, children) {
  const [oldChildren, setOldChildren] = useState(null);

  useEffect(() => {
    if (open) {
      setOldChildren(children);
      return;
    }
    const timer = setTimeout(() => setOldChildren(null), CLOSING_TIME);
    return () => clearTimeout(timer);
  }, [open, children]);

  return open ? children : oldChildren;
}
