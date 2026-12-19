// What users can change about their own account.
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { isCorrectPassword, publicUserFields, setPassword } from './auth.service.js';
import { deleteDocument } from './document.service.js';
import { deleteUserFolder } from './storage.service.js';

export async function updateProfile(userId, changes) {
  return prisma.user.update({ where: { id: userId }, data: changes, select: publicUserFields });
}

// Being logged in is not enough for the two functions below. Otherwise someone
// who finds an unlocked computer could take over or delete the account.
async function checkCurrentPassword(userId, password) {
  if (!(await isCorrectPassword(userId, password))) {
    const message = 'This password is not correct.';
    throw new AppError(400, 'WRONG_PASSWORD', message, { currentPassword: message });
  }
}

// currentToken belongs to the browser that makes the change. It stays logged in.
export async function changePassword(userId, { currentPassword, newPassword }, currentToken) {
  await checkCurrentPassword(userId, currentPassword);
  await setPassword(userId, newPassword, currentToken);
}

// Deletes the account and everything that belongs to it.
// The files go first: once the database rows are gone, nobody
// would know any more which files on the disk belong to whom.
export async function deleteAccount(userId, { currentPassword }) {
  await checkCurrentPassword(userId, currentPassword);

  const documents = await prisma.document.findMany({ where: { userId }, select: { id: true } });
  let failedCount = 0;
  for (const document of documents) {
    try {
      await deleteDocument(userId, document.id);
    } catch {
      // deleteDocument has logged the reason and kept this document.
      // Go on with the others, so as much as possible is deleted.
      failedCount += 1;
    }
  }

  if (failedCount > 0) {
    throw new AppError(
      500,
      'ACCOUNT_NOT_DELETED',
      `${failedCount} of your ${documents.length} documents could not be deleted, so your account still exists. Please try again.`,
    );
  }

  await deleteUserFolder(userId);
  // The database removes sessions, chats and messages together with the user
  await prisma.user.delete({ where: { id: userId } });
}
