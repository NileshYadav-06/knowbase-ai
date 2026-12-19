// Makes sure that every citation in an answer is real.
import { NOT_FOUND } from '../prompts/rag.prompt.js';

// Matches [S1], and also [S1, S2] and [Source S1], which some models write
const LABELS = /\[\s*(?:sources?\s+)?S\d+(?:\s*,\s*S\d+)*\s*\]/gi;

// Checks the labels in the AI's text against the chunks we gave it.
// Returns the cleaned text and only the chunks that were really cited:
//   { text: 'You get 24 days. [S1]', sources: [{ label: 'S1', chunk }] }
// An invented label like [S9] is removed. The rest is numbered again in
// reading order, so the first one in the text is always S1.
export function checkCitations(answerText, chunks) {
  const sources = [];

  function getNewLabel(oldLabel) {
    const chunk = chunks[Number(oldLabel.slice(1)) - 1];
    if (!chunk) {
      return '';
    }
    let source = sources.find((item) => item.chunk === chunk);
    if (!source) {
      source = { label: `S${sources.length + 1}`, chunk };
      sources.push(source);
    }
    return `[${source.label}]`;
  }

  const text = answerText
    .replace(LABELS, (labels) => labels.match(/S\d+/gi).map(getNewLabel).join(''))
    .replaceAll(NOT_FOUND, '')
    // A removed label can leave a space before a full stop
    .replace(/ +([.,;:!?])/g, '$1')
    .trim();

  // Sometimes a model writes only labels and no answer
  const hasWords = /[\p{L}\d]/u.test(text.replace(LABELS, ''));
  return hasWords ? { text, sources } : { text: '', sources: [] };
}

// Gives every sentence the label of the chunk that contains most of its words.
// If at least half of the words are not in any chunk, we can't tell. This happens
// when the answer uses other words or another language than the document. If that
// is so for all sentences, the labels from the model are the best we have.
export function correctLabels(answerText, chunks) {
  const chunkWords = chunks.map((chunk) => getWords(chunk.content));
  let isAnySupported = false;

  const sentences = answerText.replace(LABELS, '').split(/(?<=[.!?])\s+|\n+/);
  const labelledSentences = sentences.filter((sentence) => sentence.trim()).map((sentence) => {
    const words = [...getWords(sentence)];
    const scores = chunkWords.map((known) => words.filter((word) => known.has(word)).length / words.length);
    const bestScore = Math.max(...scores);
    if (words.length === 0 || bestScore <= 0.5) {
      return sentence.trim();
    }
    isAnySupported = true;
    return `${sentence.trim()} [S${scores.indexOf(bestScore) + 1}]`;
  });

  return isAnySupported ? labelledSentences.join(' ') : answerText;
}

// Picks the part of a chunk that fits best to what the answer says.
// A chunk can be half a page long, but people want to see the one sentence
// that proves the answer. We look for the sentence that shares the most words.
export function findExcerpt(chunkText, answerText, label) {
  const claimWords = getWords(findStatement(answerText, label));
  // Split after a sentence or a heading. A line in a PDF can also end in the
  // middle of a sentence. Then the next line starts with a small letter.
  const sentences = chunkText.split(/(?<=[.!?])\s+|\n+(?!\p{Ll})/u).filter((sentence) => sentence.trim());

  let best = { sentence: sentences[0], score: 0 };
  for (const sentence of sentences) {
    const score = [...getWords(sentence)].filter((word) => claimWords.has(word)).length;
    if (score > best.score) {
      best = { sentence, score };
    }
  }

  const characters = Array.from(best.sentence.replace(/\s+/g, ' ').trim());
  return characters.length > 300 ? `${characters.slice(0, 300).join('')}…` : characters.join('');
}

// Finds what the answer says with the help of one source:
// "You get 24 days. [S1] Bring a note. [S2][S3]" with S3 -> "Bring a note."
function findStatement(answerText, label) {
  const statements = [];
  // A piece of text, followed by one or more labels
  for (const [, statement, labels] of answerText.matchAll(/([^[\]]*)((?:\[S\d+\]\s*)+)/g)) {
    if (labels.includes(`[${label}]`)) {
      statements.push(statement);
    }
  }
  // Some models put the label in front. Then the whole answer is the best we have.
  return statements.join(' ').trim() || answerText;
}

// Lowercase words of at least 3 letters, and all numbers
function getWords(text) {
  return new Set(text.toLowerCase().match(/\p{L}{3,}|\d+/gu) ?? []);
}
