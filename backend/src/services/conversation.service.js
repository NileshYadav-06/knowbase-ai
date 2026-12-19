// Creating, listing, renaming and deleting conversations.
// As with documents, every query includes the userId of the logged-in user.
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { findExcerpt } from './citation.service.js';

const CONVERSATIONS_PER_PAGE = 30;
export const DEFAULT_TITLE = 'New chat';

const conversationFields = {
  id: true,
  title: true,
  scopeType: true,
  updatedAt: true,
  document: { select: { id: true, name: true, status: true } },
};

// Everything needed to show a message with its sources
export const messageFields = {
  id: true,
  role: true,
  content: true,
  provider: true,
  model: true,
  createdAt: true,
  sources: {
    orderBy: { rank: 'asc' },
    select: {
      label: true,
      chunk: {
        select: {
          pageNumber: true,
          content: true,
          document: { select: { id: true, name: true, status: true } },
        },
      },
    },
  },
};

export function conversationNotFound() {
  return new AppError(404, 'CONVERSATION_NOT_FOUND', 'This chat does not exist.');
}

// Turns a message from the database into what the browser gets
export function toPublicMessage({ sources, ...message }) {
  return {
    ...message,
    sources: sources.map(({ label, chunk }) => {
      // The document was deleted, or is being deleted: show nothing from it
      if (chunk?.document.status !== 'ready') {
        return { label, isAvailable: false };
      }
      return {
        label,
        isAvailable: true,
        documentId: chunk.document.id,
        documentName: chunk.document.name,
        pageNumber: chunk.pageNumber,
        excerpt: findExcerpt(chunk.content, message.content, label),
      };
    }),
  };
}

export async function createConversation(userId, { scopeType, documentId }) {
  if (scopeType === 'DOCUMENT') {
    const document = await prisma.document.findFirst({ where: { id: documentId, userId } });
    if (!document) {
      throw new AppError(404, 'DOCUMENT_NOT_FOUND', 'This document does not exist.');
    }
    if (document.status !== 'ready') {
      throw new AppError(409, 'DOCUMENT_NOT_READY', 'This document is not ready yet.');
    }
  }

  return prisma.conversation.create({
    data: { userId, title: DEFAULT_TITLE, scopeType, documentId: scopeType === 'DOCUMENT' ? documentId : null },
    select: conversationFields,
  });
}

export async function listConversations(userId, { page }) {
  const total = await prisma.conversation.count({ where: { userId } });
  const pageCount = Math.max(1, Math.ceil(total / CONVERSATIONS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);

  const conversations = await prisma.conversation.findMany({
    where: { userId },
    orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
    skip: (currentPage - 1) * CONVERSATIONS_PER_PAGE,
    take: CONVERSATIONS_PER_PAGE,
    select: conversationFields,
  });
  return { conversations, total, page: currentPage, pageCount };
}

export async function getConversation(userId, conversationId) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: { ...conversationFields, messages: { orderBy: { createdAt: 'asc' }, select: messageFields } },
  });
  if (!conversation) {
    throw conversationNotFound();
  }
  return { ...conversation, messages: conversation.messages.map(toPublicMessage) };
}

export async function renameConversation(userId, conversationId, title) {
  const result = await prisma.conversation.updateMany({ where: { id: conversationId, userId }, data: { title } });
  if (result.count === 0) {
    throw conversationNotFound();
  }
  return prisma.conversation.findFirst({ where: { id: conversationId, userId }, select: conversationFields });
}

export async function deleteConversation(userId, conversationId) {
  // The database removes the messages and sources together with it
  const result = await prisma.conversation.deleteMany({ where: { id: conversationId, userId } });
  if (result.count === 0) {
    throw conversationNotFound();
  }
}
