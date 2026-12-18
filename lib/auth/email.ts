import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { Resend } from "resend";

const resend = process.env.EMAIL_API_KEY ? new Resend(process.env.EMAIL_API_KEY) : null;

function safeErrorDetails(error: unknown): { type: string; code?: string; statusCode?: number } {
  if (typeof error !== "object" || error === null) return { type: typeof error };
  const fields = error as Record<string, unknown>;
  const typeValue = typeof fields.name === "string" && /^[a-zA-Z0-9_-]{1,48}$/.test(fields.name) ? fields.name : "Error";
  const codeValue = [fields.code, fields.type].find((value): value is string => typeof value === "string" && /^[a-zA-Z0-9_-]{1,48}$/.test(value));
  return {
    type: typeValue,
    ...(codeValue ? { code: codeValue } : {}),
    ...(typeof fields.statusCode === "number" ? { statusCode: fields.statusCode } : {}),
  };
}

export function logAuthEmailStorageFailure(error: unknown): void {
  console.error("[auth-email] token storage failed", safeErrorDetails(error));
}

export function createRawToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendAuthEmail({
  to,
  subject,
  message,
  actionLabel,
  url,
}: {
  to: string;
  subject: string;
  message: string;
  actionLabel: string;
  url: string;
}): Promise<void> {
  const from = process.env.EMAIL_FROM;
  if (!resend || !from) {
    console.error("[auth-email] delivery configuration missing", {
      apiKeyConfigured: Boolean(process.env.EMAIL_API_KEY),
      senderConfigured: Boolean(from),
    });
    throw new Error("Email delivery is not configured.");
  }

  let result;
  try {
    result = await resend.emails.send({
      from,
      to,
      subject,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:40px auto;padding:32px;color:#283b3b"><h1 style="font-family:Georgia,serif;font-weight:500">Be Happy</h1><p>${message}</p><p><a href="${url}" style="display:inline-block;padding:14px 20px;border-radius:12px;background:#397d7b;color:#fff;text-decoration:none">${actionLabel}</a></p></div>`,
    });
  } catch (error) {
    console.error("[auth-email] provider request failed", safeErrorDetails(error));
    throw new Error("Email delivery failed.");
  }

  if (result.error) {
    console.error("[auth-email] provider rejected message", safeErrorDetails(result.error));
    throw new Error("Email delivery failed.");
  }
}
