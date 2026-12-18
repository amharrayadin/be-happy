import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth/session";
import { db } from "@/src/prisma/db";
import { Link } from "@/src/i18n/navigation";
import { ProfileForms } from "@/components/profile/profile-forms";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AppNavigation } from "@/components/navigation/app-navigation";

export default function ProfilePage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; delete?: string }>;
}) {
  return <Suspense fallback={<main className="profile-page" aria-busy="true" />}><ProfileContent params={params} searchParams={searchParams} /></Suspense>;
}

async function ProfileContent({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; delete?: string }>;
}) {
  const locale = (await params).locale === "id" ? "id" : "en";
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect(`/${locale}/login`);
  const user = await db.orm.public.User.select("name", "email", "locale", "theme", "passwordHash").first({ id: userId });
  if (!user) redirect(`/${locale}/login`);
  const messages = locale === "id" ? id : en;
  const query = await searchParams;
  const preferenceLocale = user.locale === "id" ? "id" : "en";
  const theme = user.theme === "light" || user.theme === "dark" ? user.theme : "system";

  return <main className="profile-page">
    <header className="notes-header shell">
      <Link className="wordmark" href="/home" locale={locale}><span className="brand-mark">♥</span><span>be happy<span className="wordmark-dot">.</span></span></Link>
      <AppNavigation locale={locale} active="profile" labels={{ home: messages.home.navHome, notes: messages.home.notes, calendar: messages.home.calendar, profile: messages.home.profile, navigation: messages.home.navigation }} />
    </header>
    <div className="profile-content shell">
      <span className="auth-kicker">✳ be happy</span>
      <h1>{messages.profile.title}</h1>
      <p>{messages.profile.description}</p>
      <ProfileForms locale={preferenceLocale} name={user.name ?? ""} email={user.email} hasPassword={Boolean(user.passwordHash)} theme={theme} copy={messages.profile} themeCopy={messages.auth} saved={query.saved === "1"} deleteInvalid={query.delete === "invalid"} />
    </div>
  </main>;
}
