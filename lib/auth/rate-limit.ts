import "server-only";
import { createHmac } from "node:crypto";
import { db } from "@/src/prisma/db";

const WINDOW_MS = 15 * 60 * 1000;

function digest(value: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for authentication rate limiting.");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function getClientAddress(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

export async function consumeAuthLimit(
  purpose: "login" | "signup" | "password-reset",
  subject: string,
  maxAttempts: number,
): Promise<boolean> {
  const key = digest(`${purpose}:${subject}`);
  const rows = await db.query(
    db.raw.sql`
      INSERT INTO public."RateLimit" AS current_rate_limit ("key", "count", "windowStartedAt", "expiresAt")
      VALUES (${key}, 1, now(), now() + (${WINDOW_MS} * interval '1 millisecond'))
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN current_rate_limit."expiresAt" <= now() THEN 1
          ELSE current_rate_limit."count" + 1
        END,
        "windowStartedAt" = CASE
          WHEN current_rate_limit."expiresAt" <= now() THEN now()
          ELSE current_rate_limit."windowStartedAt"
        END,
        "expiresAt" = CASE
          WHEN current_rate_limit."expiresAt" <= now() THEN now() + (${WINDOW_MS} * interval '1 millisecond')
          ELSE current_rate_limit."expiresAt"
        END
      RETURNING ("count" <= ${maxAttempts}) AS "allowed"
    `.returnsRow({ allowed: "pg/bool@1" }).build(),
  );

  // Keep expired buckets from accumulating without adding a scheduled job.
  if (Math.random() < 0.01) {
    await db.execute(
      db.raw.sql`DELETE FROM public."RateLimit" WHERE "expiresAt" <= now()`.affectedCount().build(),
    );
  }

  return rows[0]?.allowed === true;
}

export async function checkAuthRequestLimit(
  purpose: "login" | "signup" | "password-reset",
  email: string,
  headers: Headers,
  emailLimit: number,
  addressLimit: number,
): Promise<boolean> {
  const [emailAllowed, addressAllowed] = await Promise.all([
    consumeAuthLimit(purpose, `email:${email}`, emailLimit),
    consumeAuthLimit(purpose, `address:${getClientAddress(headers)}`, addressLimit),
  ]);
  return emailAllowed && addressAllowed;
}
