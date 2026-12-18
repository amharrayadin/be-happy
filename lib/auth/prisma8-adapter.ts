import "server-only";
import type { Adapter } from "next-auth/adapters";
import { db } from "@/src/prisma/db";
import { generateDataKey, wrapDataKey } from "@/lib/crypto";

const userFields = ["id", "name", "email", "emailVerified", "image"] as const;

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

export const prisma8Adapter: Adapter = {
  async createUser(user) {
    const dataKey = generateDataKey();
    const wrappedKey = wrapDataKey(dataKey);
    try {
      return await db.transaction(async (tx) => {
        const created = await tx.orm.public.User.select(...userFields).create({
          email: user.email.toLowerCase(),
          emailVerified: user.emailVerified,
          name: user.name,
          image: user.image,
        });
        await tx.orm.public.UserKey.create({ userId: created.id, ...wrappedKey });
        return created;
      });
    } finally {
      dataKey.fill(0);
    }
  },

  async getUser(id) {
    return db.orm.public.User.select(...userFields).first({ id });
  },

  async getUserByEmail(email) {
    return db.orm.public.User.select(...userFields).first({ email: email.toLowerCase() });
  },

  async getUserByAccount({ provider, providerAccountId }) {
    const account = await db.orm.public.Account.select("userId")
      .first({ provider, providerAccountId });
    return account ? db.orm.public.User.select(...userFields).first({ id: account.userId }) : null;
  },

  async updateUser(user) {
    const updated = await db.orm.public.User.where({ id: user.id })
      .select(...userFields)
      .update({
        ...(user.name !== undefined ? { name: user.name } : {}),
        ...(user.email !== undefined ? { email: user.email.toLowerCase() } : {}),
        ...(user.emailVerified !== undefined ? { emailVerified: user.emailVerified } : {}),
        ...(user.image !== undefined ? { image: user.image } : {}),
      });
    if (!updated) throw new Error("Unable to update authentication user.");
    return updated;
  },

  async deleteUser(userId) {
    await db.orm.public.User.where({ id: userId }).delete();
  },

  async linkAccount(account) {
    await db.orm.public.Account.create({
      userId: account.userId,
      type: account.type,
      provider: account.provider,
      providerAccountId: account.providerAccountId,
      refresh_token: optionalString(account.refresh_token),
      access_token: optionalString(account.access_token),
      expires_at: optionalNumber(account.expires_at),
      token_type: optionalString(account.token_type),
      scope: optionalString(account.scope),
      id_token: optionalString(account.id_token),
      session_state: optionalString(account.session_state),
    });
  },

  async unlinkAccount({ provider, providerAccountId }) {
    await db.orm.public.Account.where({ provider, providerAccountId }).delete();
  },

  async createSession(session) {
    return db.orm.public.Session.create(session);
  },

  async getSessionAndUser(sessionToken) {
    const session = await db.orm.public.Session.first({ sessionToken });
    if (!session) return null;
    const user = await db.orm.public.User.select(...userFields).first({ id: session.userId });
    return user ? { session, user } : null;
  },

  async updateSession(session) {
    const updated = await db.orm.public.Session.where({ sessionToken: session.sessionToken })
      .update({
        ...(session.userId !== undefined ? { userId: session.userId } : {}),
        ...(session.expires !== undefined ? { expires: session.expires } : {}),
      });
    return updated ?? null;
  },

  async deleteSession(sessionToken) {
    const session = await db.orm.public.Session.first({ sessionToken });
    if (session) await db.orm.public.Session.where({ sessionToken }).delete();
    return session;
  },

  async createVerificationToken(token) {
    const created = await db.orm.public.VerificationToken.create(token);
    return { identifier: created.identifier, token: created.token, expires: created.expires };
  },

  async useVerificationToken({ identifier, token }) {
    const existing = await db.orm.public.VerificationToken.first({ identifier, token });
    if (existing) await db.orm.public.VerificationToken.where({ id: existing.id }).delete();
    return existing ? { identifier: existing.identifier, token: existing.token, expires: existing.expires } : null;
  },
};
