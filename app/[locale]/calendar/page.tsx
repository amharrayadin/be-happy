import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { getNotesForUserInRange, getWitaDayCountsForUserInRange, getIsoWeekCountsForUser } from "@/lib/notes/service";
import {
  addWitaCalendarDays,
  formatWitaDate,
  getIsoWeekday,
  getIsoWeeksInYear,
  getWitaDayBounds,
  getWitaIsoWeek,
  getWitaIsoWeekBounds,
  getWitaMonthBounds,
} from "@/lib/week";
import { NoteCard } from "@/components/notes/note-card";
import { Link } from "@/src/i18n/navigation";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AppNavigation } from "@/components/navigation/app-navigation";

type View = "day" | "week" | "month" | "year";
type Locale = "en" | "id";
type SearchParams = Promise<{ view?: string; date?: string; year?: string }>;

export default function CalendarPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  return <Suspense fallback={<main className="calendar-page" aria-busy="true" />}><CalendarContent params={params} searchParams={searchParams} /></Suspense>;
}

async function CalendarContent({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SearchParams }) {
  const locale: Locale = (await params).locale === "id" ? "id" : "en";
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect(`/${locale}/login`);

  const query = await searchParams;
  const messages = locale === "id" ? id : en;
  const copy = messages.calendar;
  const today = formatWitaDate(new Date(), "yyyy-MM-dd");
  const date = isValidDay(query.date) ? query.date : today;
  const requestedView = query.view;
  const view: View = requestedView === "day" || requestedView === "month" || requestedView === "year" ? requestedView : "week";
  const currentWeek = getWitaIsoWeek(new Date(`${date}T12:00:00Z`));
  const year = parseYear(query.year, currentWeek.isoYear);

  let body;
  let title: string;
  if (view === "day") {
    const bounds = getWitaDayBounds(date);
    const notes = await getNotesForUserInRange(userId, bounds.start, bounds.end);
    title = formatWitaDate(bounds.start, "EEEE, PPPP", locale);
    body = notes.length === 0
      ? <p className="calendar-empty">{copy.emptyDay}</p>
      : notes.map((note) => <NoteCard key={note.id} note={note} locale={locale} copy={messages.notes} dateLabel={formatWitaDate(note.happenedAt, "PPp", locale)} editedLabel={note.editedAt ? `${messages.notes.edited} ${formatWitaDate(note.editedAt, "PPp", locale)}` : ""} />);
  } else if (view === "week") {
    const week = getWitaIsoWeek(new Date(`${date}T12:00:00Z`));
    const bounds = getWitaIsoWeekBounds(week.isoYear, week.isoWeek);
    const notes = await getNotesForUserInRange(userId, bounds.start, bounds.end);
    title = copy.weekLabel.replace("{week}", number(locale, week.isoWeek)).replace("{year}", number(locale, week.isoYear));
    body = <div className="calendar-week-days">{Array.from({ length: 7 }, (_, index) => {
      const day = addWitaCalendarDays(formatWitaDate(bounds.start, "yyyy-MM-dd"), index);
      const dayNotes = notes.filter((note) => formatWitaDate(note.happenedAt, "yyyy-MM-dd") === day);
      return (
        <section className="calendar-day-section" key={day}>
          <header><h2>{formatWitaDate(getWitaDayBounds(day).start, "EEEE, MMM d", locale)}</h2><span>{countLabel(copy.noteCount, dayNotes.length, locale)}</span></header>
          {dayNotes.length === 0 ? <p className="calendar-day-empty">—</p> : dayNotes.map((note) => <NoteCard key={note.id} note={note} locale={locale} copy={messages.notes} dateLabel={formatWitaDate(note.happenedAt, "p", locale)} editedLabel={note.editedAt ? `${messages.notes.edited} ${formatWitaDate(note.editedAt, "PPp", locale)}` : ""} />)}
        </section>
      );
    })}</div>;
  } else if (view === "month") {
    const [yearPart, monthPart] = date.split("-").map(Number);
    const monthYear = yearPart!;
    const month = monthPart!;
    const bounds = getWitaMonthBounds(monthYear, month);
    const counts = await getWitaDayCountsForUserInRange(userId, bounds.start, bounds.end);
    const firstDay = `${monthYear.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-01`;
    const gridStart = addWitaCalendarDays(firstDay, 1 - getIsoWeekday(firstDay));
    title = formatWitaDate(bounds.start, "MMMM yyyy", locale);
    body = <MonthGrid locale={locale} copy={copy} firstDay={firstDay} gridStart={gridStart} counts={counts} />;
  } else {
    const counts = await getIsoWeekCountsForUser(userId, year);
    title = copy.yearOverview.replace("{year}", number(locale, year));
    body = <YearGrid locale={locale} copy={copy} year={year} counts={counts} />;
  }

  const previous = navigationTarget(view, date, year, -1, currentWeek.isoYear);
  const next = navigationTarget(view, date, year, 1, currentWeek.isoYear);
  const viewLabels: Record<View, string> = { day: copy.viewDay, week: copy.viewWeek, month: copy.viewMonth, year: copy.viewYear };
  return (
    <main className="calendar-page">
      <header className="calendar-header shell">
        <Link className="wordmark" href="/home" locale={locale}><span className="brand-mark">♥</span><span>be happy<span className="wordmark-dot">.</span></span></Link>
        <AppNavigation locale={locale} active="calendar" labels={{ home: messages.home.navHome, notes: messages.home.notes, calendar: messages.home.calendar, profile: messages.home.profile, navigation: messages.home.navigation }} />
      </header>
      <div className="calendar-layout shell">
        <div className="calendar-title-row">
          <div><span className="auth-kicker">✳ {copy.kicker}</span><h1>{copy.title}</h1><p>{copy.description}</p></div>
          <Link className="button button-primary" href="/notes" locale={locale}>{copy.addNote}</Link>
        </div>
        <nav className="calendar-view-tabs" aria-label={copy.title}>
          {(["day", "week", "month", "year"] as const).map((item) => <Link key={item} href={calendarHref(item, date, year)} locale={locale} aria-current={view === item ? "page" : undefined}>{viewLabels[item]}</Link>)}
        </nav>
        <section className="calendar-panel" aria-label={title}>
          <div className="calendar-panel-heading">
            <Link className="calendar-arrow" href={calendarHref(view, previous.date, previous.year)} locale={locale} aria-label={copy.previous}>←</Link>
            <h2>{title}</h2>
            <Link className="calendar-arrow" href={calendarHref(view, next.date, next.year)} locale={locale} aria-label={copy.next}>→</Link>
          </div>
          <div className="calendar-panel-tools">
            <Link href={calendarHref(view, today, getWitaIsoWeek(new Date()).isoYear)} locale={locale}>{copy.today}</Link>
            {view === "year" && <form className="calendar-year-picker" action={`/${locale}/calendar`} method="get"><input type="hidden" name="view" value="year" /><label>{copy.yearLabel}<input type="number" name="year" min={1900} max={9998} required defaultValue={year} /></label><button className="button button-secondary" type="submit">{copy.goToYear}</button></form>}
          </div>
          {body}
        </section>
      </div>
    </main>
  );
}

function MonthGrid({ locale, copy, firstDay, gridStart, counts }: {
  locale: Locale;
  copy: typeof en.calendar;
  firstDay: string;
  gridStart: string;
  counts: Record<string, number>;
}) {
  const weekdays = Array.from({ length: 7 }, (_, index) => addWitaCalendarDays(gridStart, index));
  const days = Array.from({ length: 42 }, (_, index) => addWitaCalendarDays(gridStart, index));
  const monthDays = Array.from({ length: new Date(Date.UTC(Number(firstDay.slice(0, 4)), Number(firstDay.slice(5, 7)), 0)).getUTCDate() }, (_, index) => `${firstDay.slice(0, 7)}-${String(index + 1).padStart(2, "0")}`);
  return (
    <>
      <div className="calendar-month-grid">
        {weekdays.map((day) => <div className="calendar-weekday" key={day}>{formatWitaDate(getWitaDayBounds(day).start, "EEE", locale)}</div>)}
        {days.map((day) => {
          const inMonth = day.slice(0, 7) === firstDay.slice(0, 7);
          const count = counts[day] ?? 0;
          return inMonth
            ? <Link className={`calendar-date-cell${count > 0 ? " has-notes" : ""}`} key={day} href={calendarHref("day", day, Number(day.slice(0, 4)))} locale={locale} aria-label={`${formatWitaDate(getWitaDayBounds(day).start, "PPPP", locale)} · ${countLabel(copy.noteCount, count, locale)}`}><span>{number(locale, Number(day.slice(-2)))}</span>{count > 0 && <small>{number(locale, count)}</small>}</Link>
            : <span className="calendar-date-cell outside-month" key={day} aria-hidden="true">{number(locale, Number(day.slice(-2)))}</span>;
        })}
      </div>
      <div className="calendar-month-mobile-list">
        {monthDays.map((day) => {
          const count = counts[day] ?? 0;
          return <Link key={day} href={calendarHref("day", day, Number(day.slice(0, 4)))} locale={locale}><span>{formatWitaDate(getWitaDayBounds(day).start, "EEEE, PPP", locale)}</span><strong>{countLabel(copy.noteCount, count, locale)}</strong></Link>;
        })}
      </div>
    </>
  );
}

function YearGrid({ locale, copy, year, counts }: { locale: Locale; copy: typeof en.calendar; year: number; counts: Record<number, number> }) {
  return (
    <div className="calendar-year-grid">
      {Array.from({ length: getIsoWeeksInYear(year) }, (_, index) => {
        const week = index + 1;
        const count = counts[week] ?? 0;
        const start = getWitaIsoWeekBounds(year, week).start;
        const day = formatWitaDate(start, "yyyy-MM-dd");
        const label = copy.weekLabel.replace("{week}", number(locale, week)).replace("{year}", number(locale, year));
        return <Link className={`calendar-week-cell${count > 0 ? " has-notes" : ""}`} key={week} href={calendarHref("week", day, year)} locale={locale} aria-label={`${label} · ${countLabel(copy.noteCount, count, locale)}`}><span>{copy.weekOf} {number(locale, week)}</span><strong>{number(locale, count)}</strong></Link>;
      })}
    </div>
  );
}

function calendarHref(view: View, date: string, year: number): string {
  const query = new URLSearchParams({ view, date, year: String(year) });
  return `/calendar?${query.toString()}`;
}

function isValidDay(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  try { getWitaDayBounds(value); return true; } catch { return false; }
}

function parseYear(value: string | undefined, fallback: number): number {
  const year = Number(value);
  return Number.isInteger(year) && year >= 1900 && year <= 9998 ? year : fallback;
}

function navigationTarget(view: View, date: string, year: number, direction: -1 | 1, currentYear: number): { date: string; year: number } {
  if (view === "year") return { date: `${year + direction}-01-01`, year: year + direction };
  if (view === "day") return { date: addWitaCalendarDays(date, direction), year };
  if (view === "week") return { date: addWitaCalendarDays(date, direction * 7), year };

  const dateMonth = Number(date.slice(5, 7));
  const dateYear = Number(date.slice(0, 4));
  const shifted = new Date(Date.UTC(dateYear, dateMonth - 1 + direction, 1));
  return { date: shifted.toISOString().slice(0, 10), year: currentYear };
}

function countLabel(template: string, count: number, locale: Locale): string {
  return template.replace("{count}", number(locale, count));
}

function number(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale).format(value);
}

