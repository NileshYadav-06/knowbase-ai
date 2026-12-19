// Everything that touches uploaded files on disk is in this file.
// To move to cloud storage later, only this file has to change.
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { mkdir, open, readFile, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

// Final home of the PDFs: uploads/<userId>/<random name>.pdf
export const uploadsFolder = path.join(env.storageFolder, 'uploads');

// Files wait here until we have checked them
export const tempFolder = path.join(env.storageFolder, 'temp');

mkdirSync(uploadsFolder, { recursive: true });
mkdirSync(tempFolder, { recursive: true });

// Every real PDF starts with these characters. A renamed .exe or .jpg does not.
export async function looksLikePdf(filePath) {
  const file = await open(filePath);
  try {
    const { buffer, bytesRead } = await file.read(Buffer.alloc(5), 0, 5, 0);
    return bytesRead === 5 && buffer.toString('latin1') === '%PDF-';
  } finally {
    await file.close();
  }
}

// Moves a checked file to its final place and returns its storage key.
// The name on disk is always random. A user's file name could contain
// something like "../../", so we never use it as a path.
export async function keepFile(tempPath, userId) {
  const storageKey = `${userId}/${randomUUID()}.pdf`;
  const finalPath = path.join(uploadsFolder, storageKey);

  await mkdir(path.dirname(finalPath), { recursive: true });
  await rename(tempPath, finalPath);
  return storageKey;
}

export async function readStoredFile(storageKey) {
  return readFile(path.join(uploadsFolder, storageKey));
}

// "force" means: don't complain if the file is already gone
export async function deleteFile(storageKey) {
  await rm(path.join(uploadsFolder, storageKey), { force: true });
}

// Used when an account is deleted. The id comes from our database, never from a request.
export async function deleteUserFolder(userId) {
  await rm(path.join(uploadsFolder, userId), { recursive: true, force: true });
}

export async function deleteTempFile(tempPath) {
  await rm(tempPath, { force: true });
}
