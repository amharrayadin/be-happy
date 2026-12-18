import { Link } from "@/src/i18n/navigation";
import { ArrowDown, ArrowUpRight, Check, Heart, LockKeyhole, Sparkles } from "lucide-react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { ThemeSelect } from "@/components/theme/theme-select";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

type Locale = "en" | "id";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  const locale: Locale = requestedLocale === "id" ? "id" : "en";
  const copy = (locale === "id" ? id : en).landing;

  return (
    <main className="landing" lang={locale}>
      <header className="topbar shell">
        <Link className="wordmark" href="/" locale={locale} aria-label={copy.homeAria}>
          <span className="brand-mark"><Heart size={17} fill="currentColor" strokeWidth={1.8} /></span>
          <span>be happy<span className="wordmark-dot">.</span></span>
        </Link>
        <nav className="top-actions" aria-label={copy.navigation}>
          <LanguageSwitcher locale={locale} href="/" label={copy.languageLabel} englishName={copy.englishName} indonesianName={copy.indonesianName} />
          <ThemeSelect label={copy.themeLabel} systemLabel={copy.themeSystem} lightLabel={copy.themeLight} darkLabel={copy.themeDark} />
          <Link className="signin-link" href="/login" locale={locale}>{copy.signin}</Link>
        </nav>
      </header>

      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-star">✳</span>{copy.eyebrow}</div>
          <h1>{copy.headline.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="hero-intro">{copy.intro}</p>
          <div className="hero-actions" id="get-started">
            <Link className="button button-primary" href="/signup" locale={locale}>{copy.start}<ArrowUpRight size={17} /></Link>
            <span className="no-pressure"><Check size={14} /> {copy.assurance}</span>
          </div>
          <a className="scroll-cue" href="#how-it-feels"><span><ArrowDown size={15} /></span>{copy.today}</a>
        </div>

        <div className="preview-stage" role="img" aria-label={copy.previewLabel}>
          <div className="orbit orbit-one" aria-hidden="true" />
          <div className="orbit orbit-two" aria-hidden="true" />
          <div className="sun-shape" aria-hidden="true" />
          <div className="floaty floaty-heart" aria-hidden="true"><Heart size={21} fill="currentColor" /></div>
          <div className="floaty floaty-sparkle" aria-hidden="true"><Sparkles size={20} /></div>
          <div className="journal-card">
            <div className="journal-topline"><span className="mini-brand"><Heart size={12} fill="currentColor" /></span><span>be happy</span><span className="journal-dots" aria-hidden="true">•••</span></div>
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
              {copy.weekdays.map((day, index) => <span key={`${day}-${index}`} className={index < 3 ? "day-filled" : ""}>{day}</span>)}
            </div>
            <div className="card-footer"><span aria-hidden="true">✿</span><span>{copy.cardFooter}</span><span aria-hidden="true">✿</span></div>
          </div>
          <div className="stage-caption"><span className="caption-line" />{copy.previewLabel}<span className="caption-line" /></div>
        </div>
      </section>

      <section className="features shell" id="how-it-feels">
        <div className="feature-card feature-private"><span className="feature-icon"><LockKeyhole size={18} /></span><div><h2>{copy.private}</h2><p>{copy.privateBody}</p></div><span className="feature-number">01</span></div>
        <div className="feature-card feature-weekly"><span className="feature-icon"><Sparkles size={18} /></span><div><h2>{copy.weekly}</h2><p>{copy.weeklyBody}</p></div><span className="feature-number">02</span></div>
      </section>

      <footer className="footer shell"><span>{copy.copyright}</span><span>{copy.footer}</span><nav className="footer-legal" aria-label={copy.navigation}><Link href="/privacy" locale={locale}>{copy.privacyLink}</Link><Link href="/terms" locale={locale}>{copy.termsLink}</Link></nav><span className="footer-flower" aria-hidden="true">✿</span></footer>
    </main>
  );
}
