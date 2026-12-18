import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { Resend } from "resend";

const resend = process.env.EMAIL_API_KEY ? new Resend(process.env.EMAIL_API_KEY) : null;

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
  if (!resend || !from) throw new Error("Email delivery is not configured.");

  const result = await resend.emails.send({
    from,
    to,
    subject,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:40px auto;padding:32px;color:#283b3b"><h1 style="font-family:Georgia,serif;font-weight:500">Be Happy</h1><p>${message}</p><p><a href="${url}" style="display:inline-block;padding:14px 20px;border-radius:12px;background:#397d7b;color:#fff;text-decoration:none">${actionLabel}</a></p></div>`,
  });

  if (result.error) throw new Error("Email delivery failed.");
}
