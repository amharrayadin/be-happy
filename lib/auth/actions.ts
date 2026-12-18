"use server";

import { compare, hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth/auth";
import { createRawToken, hashToken, sendAuthEmail } from "@/lib/auth/email";
import { db } from "@/src/prisma/db";
import { credentialsSchema, passwordResetSchema, signupSchema } from "@/lib/validation/auth";
import { resetUserPassword } from "@/lib/auth/verification";
import en from "@/messages/en.json";
import id from "@/messages/id.json";

export type AuthFormState = {
  message?: "invalid" | "checkEmail" | "emailUnavailable" | "signinFailed" | "resetSent" | "passwordUpdated" | "resetInvalid";
};

async function sendVerificationEmail(email: string, locale: "en" | "id"): Promise<void> {
  const rawToken = createRawToken();
  await db.orm.public.VerificationToken.create({
    identifier: `verify:${email}`,
    token: hashToken(rawToken),
    expires: new Date(Date.now() + 30 * 60 * 1000),
  });

  const url = new URL("/verify-email", process.env.AUTH_URL ?? "http://localhost:3000");
  url.searchParams.set("email", email);
  url.searchParams.set("token", rawToken);
  url.searchParams.set("lang", locale);

  const copy = (locale === "id" ? id : en).auth;

  await sendAuthEmail({ to: email, subject: copy.verifySubject, message: copy.verifyMessage, actionLabel: copy.verifyAction, url: url.toString() });
}

export async function signupAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) return { message: "invalid" };

  const { name, email, password, locale } = parsed.data;
  const existing = await db.orm.public.User
    .select("id", "passwordHash", "emailVerified")
    .first({ email });

  if (existing) {
    if (!existing.emailVerified && existing.passwordHash) {
      if (await compare(password, existing.passwordHash)) {
        try {
          await sendVerificationEmail(email, locale);
        } catch {
          return { message: "emailUnavailable" };
        }
      }
    }
    return { message: "checkEmail" };
  }

  const passwordHash = await hash(password, 12);
  await db.orm.public.User.create({ email, name, passwordHash, locale });

  try {
    await sendVerificationEmail(email, locale);
  } catch {
    return { message: "emailUnavailable" };
  }

  return { message: "checkEmail" };
}

export async function loginAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { message: "invalid" };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/home" });
  } catch (error) {
    if (error instanceof AuthError) return { message: "signinFailed" };
    throw error;
  }

  return { message: undefined };
}

export async function googleLoginAction(): Promise<void> {
  await signIn("google", { redirectTo: "/home" });
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}

export async function forgotPasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = credentialsSchema.pick({ email: true }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { message: "invalid" };

  const user = await db.orm.public.User.select("email", "locale", "passwordHash", "emailVerified")
    .first({ email: parsed.data.email });
  if (!user?.passwordHash || !user.emailVerified) return { message: "resetSent" };

  const rawToken = createRawToken();
  const locale = user.locale === "id" ? "id" : "en";
  await db.orm.public.VerificationToken.create({
    identifier: `reset:${user.email}`,
    token: hashToken(rawToken),
    expires: new Date(Date.now() + 30 * 60 * 1000),
  });

  const url = new URL("/reset-password", process.env.AUTH_URL ?? "http://localhost:3000");
  url.searchParams.set("email", user.email);
  url.searchParams.set("token", rawToken);
  url.searchParams.set("lang", locale);
  const copy = (locale === "id" ? id : en).auth;

  try {
    await sendAuthEmail({ to: user.email, subject: copy.resetSubject, message: copy.resetMessage, actionLabel: copy.resetAction, url: url.toString() });
  } catch {
    return { message: "emailUnavailable" };
  }
  return { message: "resetSent" };
}

export async function resetPasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = passwordResetSchema.safeParse({
    email: formData.get("email"),
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { message: "invalid" };

  const { email, token, password } = parsed.data;
  if (!(await resetUserPassword(email, token, await hash(password, 12)))) return { message: "resetInvalid" };
  return { message: "passwordUpdated" };
}
