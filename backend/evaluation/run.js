// Asks all questions to the real AIs and writes evaluation/RESULTS.md.
// Run it with: npm run evaluate
// It needs Ollama, and a Gemini key for the second column. It uses the test
// database, so your own documents and accounts are never touched.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';
import { isGeminiConfigured } from '../src/services/ai/gemini.js';
import { askQuestion } from '../src/services/chat.service.js';
import { createConversation } from '../src/services/conversation.service.js';
import { processNextDocument } from '../src/services/processing.service.js';
import { findRelevantChunks } from '../src/services/retrieval.service.js';
import { uploadsFolder } from '../src/services/storage.service.js';
import { makePdf } from '../tests/helpers/makePdf.js';
import { documents } from './documents.js';
import { questions } from './questions.js';

// The free plan of Gemini allows only a few questions per minute
const PAUSE_MS = 4500;

if (!env.databaseUrl.endsWith('_test')) {
  throw new Error('The evaluation must run on the test database');
}

async function addDocuments(userId) {
  await mkdir(path.join(uploadsFolder, userId), { recursive: true });
  for (const [name, pages] of Object.entries(documents)) {
    const content = makePdf(pages);
    const storageKey = `${userId}/${name}.pdf`;
    await writeFile(path.join(uploadsFolder, storageKey), content);
    await prisma.document.create({
      data: { userId, name, originalFilename: `${name}.pdf`, storageKey, sizeBytes: content.length },
    });
  }
  while (await processNextDocument());
}

// Returns a short verdict: "good", or what is wrong
function judge(item, answer) {
  const wasFound = answer.sources.length > 0;
  if (item.anyAnswer) {
    return 'read it yourself';
  }
  if (item.notFound) {
    return wasFound ? 'should say "not found"' : 'good';
  }
  if (!wasFound) {
    return 'gave up';
  }
  if (!item.facts.every((fact) => fact.test(answer.content))) {
    return 'fact is missing';
  }
  const citedPages = answer.sources.map((source) => `${source.documentName} p${source.pageNumber}`);
  return item.pages.every((page) => citedPages.includes(page)) ? 'good' : 'page is not cited';
}

async function ask(userId, item, cloudAiEnabled) {
  const { id } = await createConversation(userId, { scopeType: 'ALL' });
  const user = { id: userId, cloudAiEnabled };
  if (item.after) {
    await askQuestion(user, id, item.after);
  }
  const { answer } = await askQuestion(user, id, item.question);
  return answer;
}

function describeAnswer(answer, verdict) {
  const sources = answer.sources.map((source) => `${source.label} = ${source.documentName}, page ${source.pageNumber}`);
  return [`**${verdict}**`, answer.content.replace(/\s+/g, ' '), ...sources].join('<br>');
}

const providers = isGeminiConfigured() ? ['gemini', 'ollama'] : ['ollama'];
const score = Object.fromEntries(providers.map((provider) => [provider, 0]));
const judgedCount = questions.filter((item) => !item.anyAnswer).length;
let foundCount = 0;
const rows = [];

const user = await prisma.user.create({
  data: { email: `evaluation-${Date.now()}@example.test`, name: 'Evaluation', passwordHash: 'not-a-real-hash' },
});
try {
  await addDocuments(user.id);

  for (const item of questions) {
    const chunks = await findRelevantChunks(user.id, null, item.question, item.after);
    const foundPages = chunks.map((chunk) => `${chunk.documentName} p${chunk.pageNumber}`);
    const isFound = item.pages?.every((page) => foundPages.includes(page));
    foundCount += isFound ? 1 : 0;

    const cells = [];
    for (const provider of providers) {
      const answer = await ask(user.id, item, provider === 'gemini');
      // Gemini was busy and the local AI answered instead: don't count it for Gemini
      const isSubstitute = provider === 'gemini' && answer.provider === 'ollama';
      const verdict = isSubstitute ? 'Gemini was not available' : judge(item, answer);
      score[provider] += verdict === 'good' ? 1 : 0;
      cells.push(describeAnswer(answer, verdict));
      console.log(`${verdict === 'good' ? '  ok' : '  --'} ${provider.padEnd(7)} ${item.question} ${verdict === 'good' ? '' : `(${verdict})`}`);
    }
    const searchResult = item.pages ? (isFound ? 'yes' : '**no**') : '';
    rows.push(`| ${item.kind} | ${item.after ? `*${item.after}*<br>` : ''}${item.question} | ${searchResult} | ${cells.join(' | ')} |`);
    if (providers.includes('gemini')) {
      await wait(PAUSE_MS);
    }
  }
} finally {
  await prisma.user.delete({ where: { id: user.id } });
  await prisma.$disconnect();
  await rm(path.join(uploadsFolder, user.id), { recursive: true, force: true });
}

const names = { gemini: `Gemini (${env.geminiModel})`, ollama: `Local AI (${env.chatModel})` };
const withPages = questions.filter((item) => item.pages).length;
const summary = [
  `- **Search:** all needed pages were among the ${env.retrievalCount} passages for ${foundCount} of ${withPages} questions`,
  ...providers.map((provider) => `- **${names[provider]}:** ${score[provider]} of ${judgedCount} answers good`),
];
console.log(`\n${summary.join('\n')}`);

await writeFile(
  path.join(import.meta.dirname, 'RESULTS.md'),
  `# Results of the answer evaluation

Written by \`npm run evaluate\` on ${new Date().toISOString().slice(0, 10)}, with ${questions.length} questions about ${Object.keys(documents).length} made-up documents.

${summary.join('\n')}

"Good" means: the right fact is in the answer and the right page is cited, or the app honestly says that the
documents don't contain the answer. The script checks this with simple patterns, so read the answers as well.
This is a small test with easy documents. It does not prove how accurate the app is with other documents.

| Kind | Question | Page found | ${providers.map((provider) => names[provider]).join(' | ')} |
|---|---|---|${providers.map(() => '---').join('|')}|
${rows.join('\n')}
`,
);
