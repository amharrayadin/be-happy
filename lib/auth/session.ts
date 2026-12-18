import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";

export async function getAuthenticatedUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function requireAuthenticatedUserId(): Promise<string> {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");
  return userId;
}
