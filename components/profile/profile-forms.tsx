"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { changePasswordAction, deleteAccountAction, saveLocalePreferenceAction, updateProfileAction } from "@/lib/profile/actions";
import type { ProfileActionState } from "@/lib/profile/actions";
import { ThemeSelect } from "@/components/theme/theme-select";

type Copy = typeof import("@/messages/en.json").profile;
type ThemeCopy = typeof import("@/messages/en.json").auth;

function StateMessage({ state, copy }: { state: ProfileActionState; copy: Copy }) {
  if (!state.message) return null;
  const message = state.message === "saved" ? copy.saved
    : state.message === "passwordSaved" ? copy.passwordSaved
      : state.message === "passwordInvalid" ? copy.passwordInvalid
        : copy.invalid;
  return <p className="note-form-message" role="status">{message}</p>;
}

export function ProfileForms({ locale, name, email, hasPassword, theme, copy, themeCopy, saved, deleteInvalid }: {
  locale: "en" | "id"; name: string; email: string; hasPassword: boolean; theme: "system" | "light" | "dark";
  copy: Copy; themeCopy: ThemeCopy; saved: boolean; deleteInvalid: boolean;
}) {
  const [profileState, profileAction, profilePending] = useActionState(updateProfileAction, {});
  const [passwordState, passwordAction, passwordPending] = useActionState(changePasswordAction, {});
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteTriggerRef = useRef<HTMLButtonElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!deleteOpen) return;
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [deleteOpen]);

  return (
    <div className="profile-sections">
      <section className="profile-card">
        <h2>{copy.details}</h2>
        {saved && <p className="note-form-message" role="status">{copy.saved}</p>}
        <form action={profileAction} className="note-form">
          <label>{copy.name}<input name="name" defaultValue={name} maxLength={80} required /></label>
          <input type="hidden" name="locale" value={locale} />
          <button className="button button-primary" type="submit" disabled={profilePending}>{profilePending ? copy.saving : copy.save}</button>
          <StateMessage state={profileState} copy={copy} />
        </form>
        <p className="profile-email"><strong>{copy.email}</strong> {email}</p>
      </section>
      <section className="profile-card">
        <h2>{copy.preferences}</h2>
        <label className="profile-field"><span>{copy.language}</span>
          <select value={locale} onChange={(event) => {
            void saveLocalePreferenceAction(event.target.value);
          }}>
            <option value="en">{copy.english}</option><option value="id">{copy.indonesian}</option>
          </select>
        </label>
        <div className="profile-field"><span>{copy.theme}</span>
          <ThemeSelect label={themeCopy.themeLabel} systemLabel={themeCopy.themeSystem} lightLabel={themeCopy.themeLight} darkLabel={themeCopy.themeDark} initialTheme={theme} />
        </div>
      </section>
      {hasPassword ? <section className="profile-card">
        <h2>{copy.passwordTitle}</h2>
        <form action={passwordAction} className="note-form">
          <label>{copy.currentPassword}<input type="password" name="currentPassword" autoComplete="current-password" required /></label>
          <label>{copy.newPassword}<input type="password" name="newPassword" minLength={12} autoComplete="new-password" required /></label>
          <button className="button button-primary" type="submit" disabled={passwordPending}>{passwordPending ? copy.saving : copy.changePassword}</button>
          <StateMessage state={passwordState} copy={copy} />
        </form>
      </section> : <section className="profile-card"><h2>{copy.passwordTitle}</h2><p>{copy.noPasswordAccount}</p></section>}
      <section className="profile-card profile-danger">
        <h2>{copy.deleteTitle}</h2><p>{copy.deleteDescription}</p>
        {deleteInvalid && <p className="auth-message" role="alert">{copy.deleteInvalid}</p>}
        <button ref={deleteTriggerRef} className="button button-danger profile-delete-trigger" type="button" onClick={() => setDeleteOpen(true)}>{copy.deleteButton}</button>
      </section>
      {deleteOpen && <dialog ref={deleteDialogRef} className="confirm-dialog" aria-labelledby="delete-account-heading" onClose={() => deleteTriggerRef.current?.focus()} onCancel={(event) => { event.preventDefault(); setDeleteOpen(false); }}>
          <h2 id="delete-account-heading">{copy.confirmDeleteTitle}</h2><p>{copy.confirmDeleteDescription}</p>
          <form action={deleteAccountAction} className="note-form">
            <input type="hidden" name="locale" value={locale} />
            <label>{copy.confirmEmail}<input type="email" name="email" required autoComplete="email" autoFocus /></label>
            <div className="confirm-actions">
              <button className="button button-secondary" type="button" onClick={() => setDeleteOpen(false)}>{copy.cancel}</button>
              <button className="button button-danger" type="submit">{copy.confirmDelete}</button>
            </div>
          </form>
      </dialog>}
    </div>
  );
}
