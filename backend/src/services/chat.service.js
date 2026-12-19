// Answers a question with the user's documents (RAG):
// find fitting passages -> let the AI answer from them -> check the citations
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { buildPrompt } from '../prompts/rag.prompt.js';
import { generateAnswer } from './ai/answer.js';
import { checkCitations, correctLabels } from './citation.service.js';
import { conversationNotFound, DEFAULT_TITLE, messageFields, toPublicMessage } from './conversation.service.js';
import { findRelevantChunks } from './retrieval.service.js';

const NOT_FOUND_ANSWER =
  "I couldn't find enough information in the selected documents. Try asking in other words, or choose another document.";

// Conversations that are being answered right now. A double click
// would otherwise give two answers to the same question.
const busyConversations = new Set();

export async function askQuestion(user, conversationId, question) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: user.id },
    include: { document: true },
  });
  if (!conversation) {
    throw conversationNotFound();
  }
  if (busyConversations.has(conversationId)) {
    throw new AppError(409, 'STILL_ANSWERING', 'Please wait until the last question is answered.');
  }

  busyConversations.add(conversationId);
  try {
    await checkScope(user.id, conversation);
    const history = await getHistory(conversationId);

    // Save the question first. If the AI fails, the user doesn't have to type it again.
    const questionMessage = await saveQuestion(conversation, question);

    const previousQuestion = history.findLast((message) => message.role === 'USER')?.content;
    const chunks = await findRelevantChunks(user.id, conversation.documentId, question, previousQuestion);
    const answer = await createAnswer({ question, chunks, history, allowCloud: user.cloudAiEnabled });
    const answerMessage = await saveAnswer(conversationId, answer);

    return { question: toPublicMessage(questionMessage), answer: toPublicMessage(answerMessage) };
  } finally {
    busyConversations.delete(conversationId);
  }
}

// Is there anything to search? Gives a clear message if not.
async function checkScope(userId, conversation) {
  if (conversation.scopeType === 'DOCUMENT') {
    if (!conversation.document) {
      throw new AppError(409, 'DOCUMENT_DELETED', 'The document of this chat was deleted. Start a new chat.');
    }
    if (conversation.document.status !== 'ready') {
      throw new AppError(409, 'DOCUMENT_NOT_READY', 'The document of this chat is not ready yet.');
    }
    return;
  }

  const readyDocuments = await prisma.document.count({ where: { userId, status: 'ready' } });
  if (readyDocuments === 0) {
    throw new AppError(409, 'NO_DOCUMENTS', 'You have no documents that are ready. Upload a PDF first.');
  }
}

// The last messages, so that "and what about the second one?" makes sense
async function getHistory(conversationId) {
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'desc' },
    take: env.historyCount,
  });
  messages.reverse();

  // Leave out a question that never got an answer
  while (messages.at(-1)?.role === 'USER') {
    messages.pop();
  }
  return messages;
}

async function saveQuestion(conversation, question) {
  const lastMessage = await prisma.message.findFirst({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'desc' },
    select: messageFields,
  });
  // The same question without an answer: the user is trying again after an error
  if (lastMessage?.role === 'USER' && lastMessage.content === question) {
    return lastMessage;
  }

  // The first question becomes the title, unless the user chose one already
  if (!lastMessage && conversation.title === DEFAULT_TITLE) {
    await prisma.conversation.updateMany({ where: { id: conversation.id }, data: { title: createTitle(question) } });
  }
  return prisma.message.create({
    data: { conversationId: conversation.id, role: 'USER', content: question },
    select: messageFields,
  });
}

// The first line, cut after a whole word if it is long
function createTitle(question) {
  const firstLine = question.split('\n')[0].trim();
  if (firstLine.length <= 60) {
    return firstLine;
  }
  return `${firstLine.slice(0, 60).replace(/\s+\S*$/, '')}…`;
}

async function createAnswer({ question, chunks, history, allowCloud }) {
  const notFound = { text: NOT_FOUND_ANSWER, sources: [] };

  // Nothing fits the question, so we don't even ask the AI. That saves
  // tokens, and an AI without sources could only make something up.
  if (chunks.length === 0) {
    return { ...notFound, provider: null, model: null };
  }

  const prompt = buildPrompt({ question, chunks, history });
  const { text: rawText, provider, model } = await generateAnswer(prompt, allowCloud);
  // The small local model often names the wrong source, so we check every sentence
  const citedText = provider === 'ollama' ? correctLabels(rawText, chunks) : rawText;
  const { text, sources } = checkCitations(citedText, chunks);

  // No real source means nobody can check the answer. That includes the
  // NOT_FOUND reply. We are honest about it instead of showing a guess.
  if (sources.length === 0) {
    return { ...notFound, provider, model };
  }
  return { text, sources, provider, model };
}

async function saveAnswer(conversationId, { text, sources, provider, model }) {
  try {
    // A transaction saves everything or nothing, so an answer never loses its sources
    const [message] = await prisma.$transaction([
      prisma.message.create({
        data: {
          conversationId,
          role: 'ASSISTANT',
          content: text,
          provider,
          model,
          sources: {
            create: sources.map(({ label, chunk }, index) => ({
              label,
              rank: index + 1,
              chunkId: chunk.id,
              similarity: chunk.similarity,
            })),
          },
        },
        select: messageFields,
      }),
      // Moves this conversation to the top of the list
      prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
    ]);
    return message;
  } catch (err) {
    // P2003 and P2025: something this answer belongs to no longer exists
    if (err.code === 'P2003' || err.code === 'P2025') {
      throw new AppError(409, 'DELETED_MEANWHILE', 'The chat or document was deleted while the answer was written.');
    }
    throw err;
  }
}
