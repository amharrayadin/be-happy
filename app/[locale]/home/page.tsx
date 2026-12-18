import { Suspense } from "react";
import { logoutAction } from "@/lib/auth/actions";
import { auth } from "@/lib/auth/auth";
import { getWeekSummaryForUser } from "@/lib/notes/service";
import { getWitaIsoWeek, formatWitaDate } from "@/lib/week";
import { Link } from "@/src/i18n/navigation";
import { ThemeSelect } from "@/components/theme/theme-select";
import { NoteForm } from "@/components/notes/note-form";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { redirect } from "next/navigation";

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  return <Suspense fallback={<main className="home-page" aria-busy="true" />}><AuthenticatedHome params={params} /></Suspense>;
}

async function AuthenticatedHome({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "id" ? "id" : "en";
  const session = await auth();
  if (!session?.user?.id) redirect(`/${locale}/login`);
  const messages = locale === "id" ? id : en;
  const copy = messages.home;
  const week = getWitaIsoWeek(new Date());
  const summary = await getWeekSummaryForUser(session.user.id, week.isoYear, week.isoWeek);

  return (
    <main className="home-page" lang={locale}>
      <header className="home-header shell">
        <Link className="wordmark" href="/" locale={locale}><span className="brand-mark">♥</span><span>be happy<span className="wordmark-dot">.</span></span></Link>
        <div className="home-header-actions">
          <Link className="notes-back" href="/notes" locale={locale}>{copy.notes}</Link>
          <Link className="notes-back" href="/calendar" locale={locale}>{copy.calendar}</Link>
          <Link className="notes-back" href="/profile" locale={locale}>{copy.profile}</Link>
          <LanguageSwitcher locale={locale} href="/home" label={messages.auth.languageLabel} englishName={messages.auth.englishName} indonesianName={messages.auth.indonesianName} />
          <ThemeSelect label={messages.auth.themeLabel} systemLabel={messages.auth.themeSystem} lightLabel={messages.auth.themeLight} darkLabel={messages.auth.themeDark} />
          <form action={logoutAction}><input type="hidden" name="locale" value={locale} /><button className="home-signout" type="submit">{copy.signOut}</button></form>
        </div>
      </header>
      <section className="home-welcome shell">
        <span className="auth-kicker">✳ be happy</span>
        <h1>{copy.title}</h1>
        <p>{summary.count === 0 ? copy.reminder : copy.weekCount.replace("{count}", new Intl.NumberFormat(locale).format(summary.count))}</p>
        {summary.latest && <article className="home-latest">
          <span>{copy.latest} · {formatWitaDate(summary.latest.happenedAt, "PPp", locale)}</span>
          <p>{summary.latest.content}</p>
        </article>}
        <Link className="button button-primary home-add-link" href="/notes" locale={locale}>{summary.count === 0 ? copy.addFirst : copy.quickAdd}</Link>
        {session.user.email && <span className="home-identity">{copy.signedInAs} {session.user.email}</span>}
        <div className="home-sparkle" aria-hidden="true">✿</div>
      </section>
      {summary.count === 0 && <section className="home-quick-add shell"><h2>{copy.addFirst}</h2><NoteForm locale={locale} copy={messages.notes} /></section>}
    </main>
  );
}
