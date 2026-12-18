import { EditNoteForm } from "@/components/notes/note-form";
import { DeleteNoteDialog } from "@/components/notes/delete-note-dialog";
import type { DecryptedNote } from "@/lib/notes/service";

type Copy = typeof import("@/messages/en.json").notes;

export function NoteCard({ note, locale, copy, dateLabel, editedLabel }: {
  note: DecryptedNote;
  locale: "en" | "id";
  copy: Copy;
  dateLabel: string;
  editedLabel: string;
}) {
  return (
    <article className="note-card">
      <header className="note-card-header">
        <time dateTime={note.happenedAt.toISOString()}>{dateLabel}</time>
        {note.editedAt && <span className="note-edited">{editedLabel}</span>}
      </header>
      <p className="note-content">{note.content}</p>
      {note.tags.length > 0 && <ul className="note-tags">{note.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
      <footer className="note-card-actions">
        <EditNoteForm id={note.id} content={note.content} tags={note.tags} locale={locale} copy={copy} />
        <DeleteNoteDialog id={note.id} locale={locale} copy={copy} />
      </footer>
    </article>
  );
}
