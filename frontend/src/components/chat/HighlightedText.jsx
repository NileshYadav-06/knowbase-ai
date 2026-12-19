// Shows the text of a page and marks one sentence in it.
// The sentence can go over several lines of the page, while the excerpt has
// spaces there. So we compare word by word and allow any space in between.
export function HighlightedText({ text, excerpt }) {
  const words = excerpt
    .replace(/…$/, "")
    .trim()
    .split(/\s+/)
    // Some characters, like "(" or "?", have a special meaning in a search pattern
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const match = text.match(new RegExp(words.join("\\s+")));

  if (!match || !excerpt) {
    return text;
  }
  const end = match.index + match[0].length;
  return (
    <>
      {text.slice(0, match.index)}
      <mark className="evidence animate-highlight py-0.5">{match[0]}</mark>
      {text.slice(end)}
    </>
  );
}
