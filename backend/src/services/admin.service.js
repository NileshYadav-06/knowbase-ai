// Numbers for the person who runs the app.
//
// Privacy rule for this file: only counts, sizes, dates and account details.
// Never select document names, chat titles, questions or answers here.
import { prisma } from '../lib/prisma.js';

const ACCOUNTS_PER_PAGE = 20;
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export async function getOverview() {
  const lastWeek = new Date(Date.now() - ONE_WEEK_MS);

  const [accounts, newAccounts, activeAccounts, documentGroups, storage, chats, questions, answerGroups, answersWithoutSource, failures] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: lastWeek } } }),
      prisma.user.count({ where: { lastLoginAt: { gte: lastWeek } } }),
      prisma.document.groupBy({ by: ['status'], _count: true }),
      prisma.document.aggregate({ _sum: { sizeBytes: true } }),
      prisma.conversation.count(),
      prisma.message.count({ where: { role: 'USER' } }),
      prisma.message.groupBy({ by: ['provider'], where: { role: 'ASSISTANT' }, _count: true }),
      // Our honest "I couldn't find enough information" answers
      prisma.message.count({ where: { role: 'ASSISTANT', sources: { none: {} } } }),
      // The reasons are our own texts and never contain anything from the document
      prisma.document.groupBy({
        by: ['errorMessage'],
        where: { status: 'failed' },
        _count: true,
        orderBy: { _count: { errorMessage: 'desc' } },
      }),
    ]);

  function countDocuments(status) {
    return documentGroups.find((group) => group.status === status)?._count ?? 0;
  }
  function countAnswers(provider) {
    return answerGroups.find((group) => group.provider === provider)?._count ?? 0;
  }

  return {
    accounts: { total: accounts, newThisWeek: newAccounts, loggedInThisWeek: activeAccounts },
    documents: {
      total: documentGroups.reduce((sum, group) => sum + group._count, 0),
      ready: countDocuments('ready'),
      processing: countDocuments('processing'),
      failed: countDocuments('failed'),
      storageBytes: storage._sum.sizeBytes ?? 0,
    },
    chats: { total: chats, questions },
    answers: {
      gemini: countAnswers('gemini'),
      ollama: countAnswers('ollama'),
      withoutSource: answersWithoutSource,
    },
    failures: failures.map((group) => ({ reason: group.errorMessage ?? 'Unknown reason', count: group._count })),
  };
}

// Who logged in most recently comes first, with how much each account uses the app
export async function listAccounts({ page }) {
  const total = await prisma.user.count();
  const pageCount = Math.max(1, Math.ceil(total / ACCOUNTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);

  // Counting per account in the database is much faster than
  // loading all documents and messages just to count them here
  const accounts = await prisma.$queryRaw`
    SELECT u."id", u."name", u."email", u."role", u."createdAt", u."lastLoginAt",
      -- A session that has not ended. Prisma saves all times in UTC.
      EXISTS (SELECT 1 FROM "Session" s
        WHERE s."userId" = u."id" AND s."expiresAt" > now() AT TIME ZONE 'UTC') AS "isLoggedIn",
      (SELECT count(*)::int FROM "Document" d WHERE d."userId" = u."id") AS "documentCount",
      (SELECT coalesce(sum(d."sizeBytes"), 0)::float8 FROM "Document" d WHERE d."userId" = u."id") AS "storageBytes",
      (SELECT count(*)::int FROM "Message" m
        JOIN "Conversation" c ON c."id" = m."conversationId"
        WHERE c."userId" = u."id" AND m."role" = 'USER') AS "questionCount"
    FROM "User" u
    ORDER BY u."lastLoginAt" DESC NULLS LAST, u."id"
    LIMIT ${ACCOUNTS_PER_PAGE} OFFSET ${(currentPage - 1) * ACCOUNTS_PER_PAGE}`;

  return { accounts, total, page: currentPage, pageCount };
}
