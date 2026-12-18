import { Link } from "@/src/i18n/navigation";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

type Locale = "en" | "id";
type Copy = typeof import("@/messages/en.json").legal;

export function LegalPage({ locale, copy, kind }: { locale: Locale; copy: Copy; kind: "privacy" | "terms" }) {
  const sections = kind === "privacy"
    ? [
      [copy.dataTitle, copy.dataBody],
      [copy.encryptionTitle, copy.encryptionBody],
      [copy.providersTitle, copy.providersBody],
      [copy.retentionTitle, copy.retentionBody],
    ]
    : [
      [copy.yourAccountTitle, copy.yourAccountBody],
      [copy.yourContentTitle, copy.yourContentBody],
      [copy.serviceTitle, copy.serviceBody],
    ];

  return <main className="legal-page" lang={locale}>
    <header className="notes-header shell">
      <Link className="wordmark" href="/" locale={locale}><span className="brand-mark" aria-hidden="true">♥</span><span>be happy<span className="wordmark-dot">.</span></span></Link>
      <Link className="notes-back" href="/" locale={locale}>{copy.backHome}</Link>
    </header>
    <article className="legal-content shell">
      <span className="auth-kicker">be happy</span>
      <h1>{kind === "privacy" ? copy.privacyTitle : copy.termsTitle}</h1>
      <p className="legal-updated">{copy.lastUpdated}</p>
      <p className="legal-intro">{kind === "privacy" ? copy.privacyIntro : copy.termsIntro}</p>
      {sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
      <p className="legal-contact">{kind === "privacy" ? copy.privacyContact : copy.termsContact}</p>
      <div className="legal-links" role="group" aria-label={copy.navigation}>
        <Link href="/privacy" locale={locale}>{copy.privacyLink}</Link>
        <Link href="/terms" locale={locale}>{copy.termsLink}</Link>
        <LanguageSwitcher locale={locale} href={kind === "privacy" ? "/privacy" : "/terms"} label={copy.languageLabel} englishName={copy.englishName} indonesianName={copy.indonesianName} />
      </div>
    </article>
  </main>;
}
