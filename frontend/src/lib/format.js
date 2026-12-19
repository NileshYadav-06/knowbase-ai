// 1536000 -> "1.5 MB"
export function formatFileSize(bytes) {
  const kilobytes = bytes / 1024;
  if (kilobytes < 1) {
    return `${bytes} bytes`;
  }
  if (kilobytes < 1024) {
    return `${Math.round(kilobytes)} KB`;
  }
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

// "2026-12-19T10:00:00Z" -> "19 Dec 2026"
export function formatDate(isoDate) {
  return dateFormat.format(new Date(isoDate));
}

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// "2026-12-19T10:05:00Z" -> "19 Dec 2026, 15:35" (in the time zone of the visitor)
export function formatDateTime(isoDate) {
  return dateTimeFormat.format(new Date(isoDate));
}

// (1, "page") -> "1 page", (3, "page") -> "3 pages"
export function formatCount(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// A PDF has a line break at the end of every printed line, also in the middle
// of a sentence. On a narrow screen that leaves ugly half-empty lines. If the
// next line starts with a small letter, the sentence goes on, so we join them.
export function joinBrokenLines(text) {
  return text.replace(/\n(?=\p{Ll})/gu, " ");
}
