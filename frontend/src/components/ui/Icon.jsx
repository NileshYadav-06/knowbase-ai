// A few simple line icons, so we don't need an icon package.
// Each entry is the drawing path inside a 24 x 24 square.
const paths = {
  home: "M4 11l8-7 8 7M6 9.5V20h12V9.5",
  file: "M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6",
  chat: "M4 5h16v11H10l-5 4v-4H4z",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  logout: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  alert: "M12 8v5M12 16.5v.01M12 3l9.5 17h-19z",
};

// Icons are always next to text or inside a labelled button,
// so screen readers can skip them.
export function Icon({ name, className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={paths[name]} />
    </svg>
  );
}
