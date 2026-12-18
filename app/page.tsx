import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowUpRight, Check, Heart, LockKeyhole, Sparkles } from "lucide-react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";

type Locale = "en" | "id";

export default function Home(props: PageProps<"/">) {
  return (
    <Suspense fallback={<main className="landing" aria-busy="true" />}>
      <LandingPage searchParams={props.searchParams} />
    </Suspense>
  );
}

async function LandingPage({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const requestedLocale = (await searchParams).lang;
  const locale: Locale = requestedLocale === "id" ? "id" : "en";
  const copy = (locale === "id" ? id : en).landing;
  const alternateLocale: Locale = locale === "en" ? "id" : "en";

  return (
    <main className="landing" lang={locale}>
      <header className="topbar shell">
        <Link className="wordmark" href={`/?lang=${locale}`} aria-label={copy.homeAria}>
          <span className="brand-mark"><Heart size={17} fill="currentColor" strokeWidth={1.8} /></span>
          <span>be happy<span className="wordmark-dot">.</span></span>
        </Link>
        <nav className="top-actions" aria-label={copy.navigation}>
          <a className="language-link" href={`/?lang=${alternateLocale}`}>{copy.language}</a>
          <a className="signin-link" href={`/login?lang=${locale}`}>{copy.signin}</a>
        </nav>
      </header>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-star">✳</span>{copy.eyebrow}</div>
          <h1>{copy.headline.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="hero-intro">{copy.intro}</p>
          <div className="hero-actions" id="get-started">
            <a className="button button-primary" href={`/signup?lang=${locale}`}>{copy.start}<ArrowUpRight size={17} /></a>
            <span className="no-pressure"><Check size={14} /> {copy.assurance}</span>
          </div>
          <a className="scroll-cue" href="#how-it-feels"><span><ArrowDown size={15} /></span>{copy.today}</a>
        </div>

        <div className="preview-stage" aria-label={copy.previewLabel}>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="sun-shape" />
          <div className="floaty floaty-heart"><Heart size={21} fill="currentColor" /></div>
          <div className="floaty floaty-sparkle"><Sparkles size={20} /></div>
          <div className="journal-card">
            <div className="journal-topline"><span className="mini-brand"><Heart size={12} fill="currentColor" /></span><span>be happy</span><span className="journal-dots">•••</span></div>
            <div className="journal-label">{copy.previewLabel}</div>
            <div className="journal-week">{copy.week}</div>
            <div className="note-count"><span className="count-icon"><Sparkles size={15} /></span><span>{copy.count}</span><span className="count-decoration">✳</span></div>
            <div className="note-list">
              {[copy.note1, copy.note2, copy.note3].map((note, index) => (
                <div className="note-row" key={note}>
                  <span className={`note-dot note-dot-${index + 1}`} />
                  <span>{note}</span>
                  <span className="note-check"><Check size={12} /></span>
                </div>
              ))}
            </div>
            <div className="week-strip" aria-hidden="true">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span key={`${day}-${index}`} className={index < 3 ? "day-filled" : ""}>{day}</span>)}
            </div>
            <div className="card-footer"><span>✿</span><span>little things count</span><span>✿</span></div>
          </div>
          <div className="stage-caption"><span className="caption-line" />{copy.previewLabel}<span className="caption-line" /></div>
        </div>
      </section>

      <section className="features shell" id="how-it-feels">
        <div className="feature-card feature-private"><span className="feature-icon"><LockKeyhole size={18} /></span><div><h2>{copy.private}</h2><p>{copy.privateBody}</p></div><span className="feature-number">01</span></div>
        <div className="feature-card feature-weekly"><span className="feature-icon"><Sparkles size={18} /></span><div><h2>{copy.weekly}</h2><p>{copy.weeklyBody}</p></div><span className="feature-number">02</span></div>
      </section>

      <footer className="footer shell"><span>© 2026 be happy</span><span>{copy.footer}</span><span className="footer-flower">✿</span></footer>
    </main>
  );
}
