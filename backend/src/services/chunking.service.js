// Cuts the text of one page into chunks: pieces small enough for the AI.
//
// Two neighbouring chunks share some text (the overlap). Without it, a
// sentence that is cut in two would not be complete in either chunk.
export function splitIntoChunks(text, chunkSize, overlap) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = findChunkEnd(text, start, chunkSize);
    const chunk = text.slice(start, end).trim();
    if (chunk) {
      chunks.push(chunk);
    }
    if (end === text.length) {
      break;
    }
    start = findNextStart(text, end, overlap);
  }
  return chunks;
}

// Finds a good place to stop: best after a paragraph, then after a
// sentence or line, then after a word.
function findChunkEnd(text, start, chunkSize) {
  const latestEnd = start + chunkSize;
  if (latestEnd >= text.length) {
    return text.length;
  }

  // Only look in the second half, so chunks never get too short
  const earliestEnd = start + Math.ceil(chunkSize / 2);
  const searchArea = text.slice(earliestEnd, latestEnd);

  for (const pattern of [/\n\n/g, /[.!?]\s|\n/g, /\s/g]) {
    const lastMatch = [...searchArea.matchAll(pattern)].at(-1);
    if (lastMatch) {
      return earliestEnd + lastMatch.index + lastMatch[0].length;
    }
  }
  // One extremely long word: cut it
  return avoidHalfCharacter(text, latestEnd);
}

// The next chunk starts a bit before the end of this one, at the start of a word
function findNextStart(text, end, overlap) {
  const start = end - overlap;
  const nextSpace = text.slice(start, end).search(/\s/);

  if (nextSpace === -1) {
    return avoidHalfCharacter(text, start);
  }
  return start + nextSpace + 1;
}

// Some characters, like emoji, use two positions in a JavaScript string.
// This makes sure we never cut between them.
function avoidHalfCharacter(text, position) {
  const isSecondHalf = /[\uDC00-\uDFFF]/.test(text[position]);
  return isSecondHalf ? position - 1 : position;
}
