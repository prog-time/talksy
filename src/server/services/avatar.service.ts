import fs from 'node:fs/promises';
import path from 'node:path';

import { prisma } from '../config/prisma.js';

export const AVATARS_DIR = path.resolve('uploads/avatars');

const CONTENT_TYPE_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

const ensureAvatarsDir = async (): Promise<void> => {
  await fs.mkdir(AVATARS_DIR, { recursive: true });
};

const deleteExistingAvatarFile = async (userId: string): Promise<void> => {
  try {
    const files = await fs.readdir(AVATARS_DIR);
    const toDelete = files.filter((f) => f.startsWith(`${userId}.`));
    await Promise.all(toDelete.map((f) => fs.unlink(path.join(AVATARS_DIR, f))));
  } catch {
    // Directory may not exist yet — handled by ensureAvatarsDir
  }
};

const downloadAndStore = async (userId: string, externalUrl: string): Promise<string | null> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(externalUrl, { signal: controller.signal });
    if (!res.ok || !res.body) return null;

    const contentType = res.headers.get('content-type')?.split(';')[0].trim() ?? '';
    const ext = CONTENT_TYPE_TO_EXT[contentType] ?? 'jpg';

    await deleteExistingAvatarFile(userId);

    const filePath = path.join(AVATARS_DIR, `${userId}.${ext}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(filePath, buffer);

    return `/uploads/avatars/${userId}.${ext}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
};

interface SyncAvatarResult {
  avatarUrl: string | null;
  externalAvatarUrl: string | null;
}

const syncAvatar = async (
  userId: string,
  currentExtUrl: string | null | undefined,
  currentLocalUrl: string | null | undefined,
  incomingExtUrl: string | null | undefined,
): Promise<SyncAvatarResult> => {
  const fallback: SyncAvatarResult = {
    avatarUrl: currentLocalUrl ?? null,
    externalAvatarUrl: currentExtUrl ?? null,
  };

  if (!incomingExtUrl) return fallback;

  // URL hasn't changed and we already have a locally stored file — skip download
  const alreadyLocal = currentLocalUrl?.startsWith('/uploads');
  if (incomingExtUrl === currentExtUrl && alreadyLocal) return fallback;

  const localUrl = await downloadAndStore(userId, incomingExtUrl);
  if (!localUrl) return fallback;

  await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: localUrl, externalAvatarUrl: incomingExtUrl },
  });

  return { avatarUrl: localUrl, externalAvatarUrl: incomingExtUrl };
};

export const avatarService = { ensureAvatarsDir, syncAvatar };
