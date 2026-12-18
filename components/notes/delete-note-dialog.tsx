"use client";

import { useEffect, useRef, useState } from "react";
import { deleteNoteAction } from "@/lib/notes/actions";

type Copy = typeof import("@/messages/en.json").notes;

export function DeleteNoteDialog({ id, locale, copy }: { id: string; locale: "en" | "id"; copy: Copy }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);

  return (
    <>
      <button ref={triggerRef} className="note-delete-trigger" type="button" onClick={() => setOpen(true)}>{copy.delete}</button>
      {open && (
        <dialog ref={dialogRef} className="confirm-dialog" aria-labelledby={`delete-title-${id}`} aria-describedby={`delete-description-${id}`} onClose={() => triggerRef.current?.focus()} onCancel={(event) => { event.preventDefault(); setOpen(false); }}>
            <h2 id={`delete-title-${id}`}>{copy.deleteTitle}</h2>
            <p id={`delete-description-${id}`}>{copy.deleteDescription}</p>
            <div className="confirm-actions">
              <button className="button button-secondary" type="button" onClick={() => setOpen(false)}>{copy.cancel}</button>
              <form action={deleteNoteAction} onSubmit={() => setOpen(false)}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="locale" value={locale} />
                <button className="button button-danger" type="submit">{copy.confirmDelete}</button>
              </form>
            </div>
        </dialog>
      )}
    </>
  );
}
