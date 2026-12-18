"use client";

import { useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { createNoteAction, updateNoteAction } from "@/lib/notes/actions";
import type { NoteActionState } from "@/lib/notes/actions";

type Copy = typeof import("@/messages/en.json").notes;

function FormMessage({ state, copy }: { state: NoteActionState; copy: Copy }) {
  if (!state.message) return null;
  return <p className="note-form-message" role="status">{state.message === "saved" ? copy.saved : copy.invalid}</p>;
}

export function NoteForm({ locale, copy }: { locale: "en" | "id"; copy: Copy }) {
  const [state, action, pending] = useActionState(createNoteAction, {});

  return (
    <form action={action} className="note-form">
      <input type="hidden" name="locale" value={locale} />
      <label>{copy.contentLabel}<textarea name="content" required maxLength={1000} rows={4} placeholder={copy.contentPlaceholder} /></label>
      <label>{copy.tagsLabel}<input name="tags" maxLength={400} placeholder={copy.tagsPlaceholder} /></label>
      <FormMessage state={state} copy={copy} />
      <button className="button button-primary" type="submit" disabled={pending} aria-busy={pending}>{pending ? copy.pending : copy.save}<ArrowUpRight size={16} /></button>
    </form>
  );
}

export function EditNoteForm({
  id,
  content,
  tags,
  locale,
  copy,
}: {
  id: string;
  content: string;
  tags: string[];
  locale: "en" | "id";
  copy: Copy;
}) {
  const [state, action, pending] = useActionState(updateNoteAction, {});

  return (
    <details className="note-edit">
      <summary>{copy.edit}</summary>
      <form action={action} className="note-form">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="locale" value={locale} />
        <label>{copy.contentLabel}<textarea name="content" required maxLength={1000} rows={4} defaultValue={content} /></label>
        <label>{copy.tagsLabel}<input name="tags" maxLength={400} defaultValue={tags.join(", ")} /></label>
        <FormMessage state={state} copy={copy} />
        <button className="button button-primary" type="submit" disabled={pending} aria-busy={pending}>{pending ? copy.pending : copy.save}<ArrowUpRight size={16} /></button>
      </form>
    </details>
  );
}
