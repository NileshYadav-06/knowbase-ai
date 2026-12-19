import { useEffect, useRef } from "react";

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
