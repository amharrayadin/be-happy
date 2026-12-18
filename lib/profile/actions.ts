"use server";

import { compare, hash } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOut } from "@/lib/auth/auth";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/src/prisma/db";
import { z } from "zod";

const localeSchema = z.enum(["en", "id"]);
const themeSchema = z.enum(["system", "light", "dark"]);
const nameSchema = z.string().trim().min(1).max(80);
const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(12).max(128).refine((value) => new TextEncoder().encode(value).length <= 72),
});
const deleteSchema = z.object({ email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()), locale: localeSchema });

export type ProfileActionState = { message?: "saved" | "invalid" | "passwordInvalid" | "passwordSaved" | "deleteInvalid" };

export async function updateProfileAction(_state: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");
  const parsed = z.object({ name: nameSchema, locale: localeSchema }).safeParse({ name: formData.get("name"), locale: formData.get("locale") });
  if (!parsed.success) return { message: "invalid" };
  await db.orm.public.User.where({ id: userId }).update({ name: parsed.data.name, locale: parsed.data.locale });
  (await cookies()).set("NEXT_LOCALE", parsed.data.locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  redirect(`/${parsed.data.locale}/profile?saved=1`);
}

export async function saveThemePreferenceAction(value: unknown): Promise<void> {
  const parsed = themeSchema.safeParse(value);
  const userId = await getAuthenticatedUserId();
  if (!parsed.success || !userId) return;
  await db.orm.public.User.where({ id: userId }).update({ theme: parsed.data });
  (await cookies()).set("be-happy-theme", parsed.data, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}

export async function saveLocalePreferenceAction(value: unknown): Promise<void> {
  const parsed = localeSchema.safeParse(value);
  const userId = await getAuthenticatedUserId();
  if (!parsed.success || !userId) return;
  await db.orm.public.User.where({ id: userId }).update({ locale: parsed.data });
  (await cookies()).set("NEXT_LOCALE", parsed.data, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  redirect(`/${parsed.data}/profile`);
}

export async function changePasswordAction(_state: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");
  const parsed = passwordSchema.safeParse({ currentPassword: formData.get("currentPassword"), newPassword: formData.get("newPassword") });
  if (!parsed.success) return { message: "invalid" };
  const user = await db.orm.public.User.select("passwordHash").first({ id: userId });
  if (!user?.passwordHash) return { message: "passwordInvalid" };
  if (!(await compare(parsed.data.currentPassword, user.passwordHash))) return { message: "passwordInvalid" };
  await db.orm.public.User.where({ id: userId }).update({ passwordHash: await hash(parsed.data.newPassword, 12) });
  return { message: "passwordSaved" };
}

export async function deleteAccountAction(formData: FormData): Promise<void> {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");
  const parsed = deleteSchema.safeParse({ email: formData.get("email"), locale: formData.get("locale") });
  const locale = parsed.success ? parsed.data.locale : "en";
  if (!parsed.success) redirect(`/${locale}/profile?delete=invalid`);
  const user = await db.orm.public.User.select("email").first({ id: userId });
  if (!user || user.email !== parsed.data.email) redirect(`/${locale}/profile?delete=invalid`);
  await db.orm.public.User.where({ id: userId }).delete();
  await signOut({ redirectTo: `/${locale}` });
}
