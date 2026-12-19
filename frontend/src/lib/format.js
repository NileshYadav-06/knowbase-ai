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

// (1, "page") -> "1 page", (3, "page") -> "3 pages"
export function formatCount(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
