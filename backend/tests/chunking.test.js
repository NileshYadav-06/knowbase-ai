import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitIntoChunks } from '../src/services/chunking.service.js';

test('short text stays in one chunk and empty text gives none', () => {
  assert.deepEqual(splitIntoChunks('A short page.', 100, 20), ['A short page.']);
  assert.deepEqual(splitIntoChunks('', 100, 20), []);
  assert.deepEqual(splitIntoChunks('  \n ', 100, 20), []);
});

test('long text: no word gets lost, chunks overlap and end after a sentence', () => {
  const sentences = Array.from({ length: 60 }, (_, i) => `Sentence number${i} has a few words.`);
  const chunks = splitIntoChunks(sentences.join(' '), 300, 60);

  assert.ok(chunks.length > 5);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 300);
    assert.ok(chunk.endsWith('.'), chunk);
  }
  // Every sentence is complete in at least one chunk
  for (const sentence of sentences) {
    assert.ok(chunks.some((chunk) => chunk.includes(sentence)), sentence);
  }
  // Each chunk starts with words that were already in the one before it
  for (let i = 1; i < chunks.length; i++) {
    const firstWords = chunks[i].split(' ').slice(0, 4).join(' ');
    assert.ok(chunks[i - 1].includes(firstWords));
  }
});

test('a paragraph end is preferred over a sentence end', () => {
  const text = `${'a'.repeat(60)}\n\nNext paragraph. More text that goes on and on and on.`;
  assert.equal(splitIntoChunks(text, 80, 10)[0], 'a'.repeat(60));
});

test('text without any spaces is cut, but never in the middle of an emoji', () => {
  const chunks = splitIntoChunks('😀'.repeat(200), 101, 21);

  assert.ok(chunks.length > 1);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 101);
    assert.ok(chunk.isWellFormed());
  }
});
