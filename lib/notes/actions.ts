"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { createNote, deleteNote, updateNote } from "@/lib/notes/service";
import { deleteNoteSchema, noteInputSchema, updateNoteSchema } from "@/lib/validation/notes";

export type NoteActionState = { message?: "saved" | "invalid" };

async function requireUser(locale: "en" | "id"): Promise<string> {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect(`/${locale}/login`);
  return userId;
}

export async function createNoteAction(_state: NoteActionState, formData: FormData): Promise<NoteActionState> {
  const parsed = noteInputSchema.safeParse({
    content: formData.get("content"),
    tags: formData.get("tags"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) return { message: "invalid" };

  const userId = await requireUser(parsed.data.locale);
  await createNote(userId, parsed.data.content, parsed.data.tags);
  revalidatePath(`/${parsed.data.locale}/notes`);
  revalidatePath(`/${parsed.data.locale}/home`);
  return { message: "saved" };
}

export async function updateNoteAction(_state: NoteActionState, formData: FormData): Promise<NoteActionState> {
  const parsed = updateNoteSchema.safeParse({
    id: formData.get("id"),
    content: formData.get("content"),
    tags: formData.get("tags"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) return { message: "invalid" };

  const userId = await requireUser(parsed.data.locale);
  const updated = await updateNote(userId, parsed.data.id, parsed.data.content, parsed.data.tags);
  if (!updated) return { message: "invalid" };
  revalidatePath(`/${parsed.data.locale}/notes`);
  revalidatePath(`/${parsed.data.locale}/home`);
  return { message: "saved" };
}

export async function deleteNoteAction(formData: FormData): Promise<void> {
  const parsed = deleteNoteSchema.safeParse({ id: formData.get("id"), locale: formData.get("locale") });
  if (!parsed.success) return;

  const userId = await requireUser(parsed.data.locale);
  await deleteNote(userId, parsed.data.id);
  revalidatePath(`/${parsed.data.locale}/notes`);
  revalidatePath(`/${parsed.data.locale}/home`);
}
