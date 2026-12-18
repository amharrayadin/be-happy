import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/auth-forms";

type SearchParams = Promise<{ error?: string | string[]; notice?: string | string[] }>;

export default function LoginPage(props: { params: Promise<{ locale: string }>; searchParams: SearchParams }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><LoginPageContent params={props.params} searchParams={props.searchParams} /></Suspense>;
}

async function LoginPageContent({ searchParams, params: routeParams }: { searchParams: SearchParams; params: Promise<{ locale: string }> }) {
  const search = await searchParams;
  const { locale: routeLocale } = await routeParams;
  const locale = routeLocale === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  const notice = typeof search.error === "string" ? search.error : search.notice;
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return <AuthShell locale={locale} copy={messages.auth} mode="login" notice={typeof notice === "string" ? notice : undefined}><LoginForm locale={locale} copy={messages.auth} googleEnabled={googleEnabled} /></AuthShell>;
}
