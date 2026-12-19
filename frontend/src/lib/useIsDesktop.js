import { useSyncExternalStore } from "react";

// The same width as Tailwind's "lg"
const QUERY = "(min-width: 64rem)";

function subscribe(onChange) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// true on wide screens. Usually CSS is enough for this. We need it when
// a component should exist only once, in one of two places.
export function useIsDesktop() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    // The server doesn't know the screen size
    () => false,
  );
}
