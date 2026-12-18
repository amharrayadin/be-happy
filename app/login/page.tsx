import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/auth-forms";

type SearchParams = Promise<{ lang?: string; error?: string | string[]; notice?: string | string[] }>;

export default function LoginPage(props: { searchParams: SearchParams }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><LoginPageContent searchParams={props.searchParams} /></Suspense>;
}

async function LoginPageContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const locale = params.lang === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  const notice = typeof params.error === "string" ? params.error : params.notice;
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return <AuthShell locale={locale} copy={messages.auth} mode="login" notice={typeof notice === "string" ? notice : undefined}><LoginForm locale={locale} copy={messages.auth} googleEnabled={googleEnabled} /></AuthShell>;
}
