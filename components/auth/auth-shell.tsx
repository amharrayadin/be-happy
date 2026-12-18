import { Link } from "@/src/i18n/navigation";
import { Heart } from "lucide-react";
import { ThemeSelect } from "@/components/theme/theme-select";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

type Copy = typeof import("@/messages/en.json").auth;

export function AuthShell({
  locale,
  copy,
  children,
  mode,
  notice,
}: {
  locale: "en" | "id";
  copy: Copy;
  children: React.ReactNode;
  mode: "signup" | "login" | "forgot" | "reset";
  notice?: string;
}) {
  const title = mode === "signup" ? copy.signupTitle : mode === "login" ? copy.loginTitle : mode === "forgot" ? copy.resetTitle : copy.resetPassword;
  const description = mode === "signup" ? copy.signupDescription : mode === "login" ? copy.loginDescription : copy.resetDescription;
  const noticeText = notice === "verified" ? copy.verified
    : notice === "linkInvalid" ? copy.linkInvalid
      : notice === "OAuthAccountNotLinked" ? copy.accountLinkRequired
        : null;
  const switchHref = mode === "forgot" ? "/forgot-password" : mode === "reset" ? "/reset-password" : mode === "signup" ? "/signup" : "/login";

  return (
    <main className="auth-page" lang={locale}>
      <header className="auth-topbar shell">
        <Link className="wordmark" href="/" locale={locale} aria-label={copy.home}>
          <span className="brand-mark"><Heart size={17} fill="currentColor" /></span><span>be happy<span className="wordmark-dot">.</span></span>
        </Link>
        <div className="auth-header-actions">
          <LanguageSwitcher locale={locale} href={switchHref} label={copy.languageLabel} englishName={copy.englishName} indonesianName={copy.indonesianName} />
          <ThemeSelect label={copy.themeLabel} systemLabel={copy.themeSystem} lightLabel={copy.themeLight} darkLabel={copy.themeDark} />
        </div>
      </header>
      <section className="auth-layout shell">
        <div className="auth-aside">
          <span className="auth-kicker">✳ {copy.kicker}</span>
          <h1>{title}</h1>
          <p>{description}</p>
          <div className="auth-aside-note"><span>✿</span>{copy.asideNote}</div>
        </div>
        <div className="auth-card">
          <div className="auth-card-heading"><span>{mode === "signup" ? "01" : mode === "login" ? "02" : "03"}</span><span>{mode === "signup" ? copy.signup : mode === "login" ? copy.login : mode === "forgot" ? copy.sendReset : copy.resetPassword}</span></div>
          {noticeText && <p className="auth-message" role="status">{noticeText}</p>}
          {children}
          <p className="auth-switch">{mode === "signup" ? copy.haveAccount : mode === "login" ? copy.needAccount : copy.haveAccount} <Link href={mode === "signup" ? "/login" : mode === "login" ? "/signup" : "/login"} locale={locale}>{mode === "login" ? copy.signupLink : copy.loginLink}</Link></p>
        </div>
      </section>
      <footer className="auth-footer shell"><span>© 2026 be happy</span><span>✿</span></footer>
    </main>
  );
}
