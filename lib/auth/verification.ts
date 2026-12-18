import "server-only";
import { db } from "@/src/prisma/db";
import { hashToken } from "@/lib/auth/email";

export async function verifyUserEmail(email: string, rawToken: string): Promise<boolean> {
  const identifier = `verify:${email}`;
  const tokenHash = hashToken(rawToken);

  return db.transaction(async (tx) => {
    const token = await tx.orm.public.VerificationToken.first({ identifier, token: tokenHash });
    if (!token || token.expires <= new Date()) return false;

    const deleted = await tx.orm.public.VerificationToken.where({ id: token.id }).delete();
    if (!deleted) return false;
    await tx.orm.public.User.where({ email }).update({ emailVerified: new Date() });
    return true;
  });
}

export async function resetUserPassword(email: string, rawToken: string, passwordHash: string): Promise<boolean> {
  const identifier = `reset:${email}`;
  const tokenHash = hashToken(rawToken);

  return db.transaction(async (tx) => {
    const token = await tx.orm.public.VerificationToken.first({ identifier, token: tokenHash });
    if (!token || token.expires <= new Date()) return false;

    const deleted = await tx.orm.public.VerificationToken.where({ id: token.id }).delete();
    if (!deleted) return false;
    await tx.orm.public.User.where({ email }).update({ passwordHash });
    return true;
  });
}
