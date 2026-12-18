import "server-only";
import { db } from "@/src/prisma/db";
import { generateDataKey, unwrapDataKey, wrapDataKey } from "./index";

async function loadOrCreateUserDataKey(userId: string): Promise<Buffer> {
  const existing = await db.orm.public.UserKey.select("wrappedDek", "kekVersion").first({ userId });
  if (existing) return unwrapDataKey(existing.wrappedDek, existing.kekVersion);

  const dataKey = generateDataKey();
  const wrappedKey = wrapDataKey(dataKey);
  try {
    await db.orm.public.UserKey.create({ userId, ...wrappedKey });
    return dataKey;
  } catch (error) {
    dataKey.fill(0);
    const concurrentKey = await db.orm.public.UserKey.select("wrappedDek", "kekVersion").first({ userId });
    if (concurrentKey) return unwrapDataKey(concurrentKey.wrappedDek, concurrentKey.kekVersion);
    throw error;
  }
}

export async function withUserDataKey<T>(userId: string, action: (key: Buffer) => Promise<T>): Promise<T> {
  const dataKey = await loadOrCreateUserDataKey(userId);
  try {
    return await action(dataKey);
  } finally {
    dataKey.fill(0);
  }
}
