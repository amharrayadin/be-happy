import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { getNotesForUser } from "@/lib/notes/service";
import { formatWitaDate } from "@/lib/week";
import { Link } from "@/src/i18n/navigation";
import { NoteForm } from "@/components/notes/note-form";
import { NoteCard } from "@/components/notes/note-card";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AppNavigation } from "@/components/navigation/app-navigation";

export default function NotesPage({ params }: { params: Promise<{ locale: string }> }) {
  return <Suspense fallback={<main className="notes-page" aria-busy="true" />}><NotesContent params={params} /></Suspense>;
}

async function NotesContent({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "id" ? "id" : "en";
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect(`/${locale}/login`);

  const messages = locale === "id" ? id : en;
  const copy = messages.notes;
  const notes = await getNotesForUser(userId);

  return (
    <main className="notes-page">
      <header className="notes-header shell">
        <Link className="wordmark" href="/home" locale={locale}><span className="brand-mark">♥</span><span>be happy<span className="wordmark-dot">.</span></span></Link>
        <AppNavigation locale={locale} active="notes" labels={{ home: messages.home.navHome, notes: messages.home.notes, calendar: messages.home.calendar, profile: messages.home.profile, navigation: messages.home.navigation }} />
      </header>
      <div className="notes-layout shell">
        <section className="notes-composer">
          <span className="auth-kicker">✳ {copy.kicker}</span>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          <NoteForm locale={locale} copy={copy} />
        </section>
        <section className="notes-history" aria-label={copy.history}>
          <h2>{copy.history}</h2>
          {notes.length === 0
            ? <p className="notes-empty">{copy.empty}</p>
            : notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                locale={locale}
                copy={copy}
                dateLabel={formatWitaDate(note.happenedAt, "PPp", locale)}
                editedLabel={note.editedAt ? `${copy.edited} ${formatWitaDate(note.editedAt, "PPp", locale)}` : ""}
              />
            ))}
        </section>
      </div>
    </main>
  );
}
