import { Suspense } from "react";
import { logoutAction } from "@/lib/auth/actions";
import { auth } from "@/lib/auth/auth";
import { Link } from "@/src/i18n/navigation";
import { ThemeSelect } from "@/components/theme/theme-select";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { redirect } from "next/navigation";

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  return <Suspense fallback={<main className="home-page" aria-busy="true" />}><AuthenticatedHome params={params} /></Suspense>;
}

async function AuthenticatedHome({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "id" ? "id" : "en";
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);
  const messages = locale === "id" ? id : en;
  const copy = messages.home;

  return (
    <main className="home-page" lang={locale}>
      <header className="home-header shell">
        <Link className="wordmark" href="/" locale={locale}><span className="brand-mark">♥</span><span>be happy<span className="wordmark-dot">.</span></span></Link>
        <div className="home-header-actions">
          <Link className="notes-back" href="/notes" locale={locale}>{copy.notes}</Link>
          <ThemeSelect label={messages.auth.themeLabel} systemLabel={messages.auth.themeSystem} lightLabel={messages.auth.themeLight} darkLabel={messages.auth.themeDark} />
          <form action={logoutAction}><input type="hidden" name="locale" value={locale} /><button className="home-signout" type="submit">{copy.signOut}</button></form>
        </div>
      </header>
      <section className="home-welcome shell">
        <span className="auth-kicker">✳ be happy</span>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
        {session.user.email && <span className="home-identity">{copy.signedInAs} {session.user.email}</span>}
        <div className="home-sparkle" aria-hidden="true">✿</div>
      </section>
    </main>
  );
}
