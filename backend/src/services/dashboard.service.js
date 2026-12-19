import { prisma } from '../lib/prisma.js';

const RECENT_COUNT = 5;

// The numbers and lists on the dashboard, all about one user
export async function getDashboard(userId) {
  const [documentGroups, conversationCount, recentDocuments, recentConversations] = await Promise.all([
    prisma.document.groupBy({ by: ['status'], where: { userId }, _count: true, _sum: { sizeBytes: true } }),
    prisma.conversation.count({ where: { userId } }),
    prisma.document.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: RECENT_COUNT,
      select: { id: true, name: true, status: true, createdAt: true },
    }),
    prisma.conversation.findMany({
      where: { userId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      take: RECENT_COUNT,
      select: { id: true, title: true, updatedAt: true },
    }),
  ]);

  function countDocuments(status) {
    return documentGroups.find((group) => group.status === status)?._count ?? 0;
  }

  return {
    documents: {
      total: documentGroups.reduce((sum, group) => sum + group._count, 0),
      ready: countDocuments('ready'),
      processing: countDocuments('processing'),
      failed: countDocuments('failed'),
      storageBytes: documentGroups.reduce((sum, group) => sum + group._sum.sizeBytes, 0),
    },
    conversationCount,
    recentDocuments,
    recentConversations,
  };
}
