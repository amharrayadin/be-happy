import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";

type SearchParams = Promise<{ lang?: string }>;

export default function ForgotPasswordPage(props: { searchParams: SearchParams }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><ForgotPasswordContent searchParams={props.searchParams} /></Suspense>;
}

async function ForgotPasswordContent({ searchParams }: { searchParams: SearchParams }) {
  const locale = (await searchParams).lang === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  return <AuthShell locale={locale} copy={messages.auth} mode="forgot"><ForgotPasswordForm copy={messages.auth} /></AuthShell>;
}
