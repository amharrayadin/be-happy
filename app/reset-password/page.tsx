import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

type SearchParams = Promise<{ lang?: string; email?: string; token?: string }>;

export default function ResetPasswordPage(props: { searchParams: SearchParams }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><ResetPasswordContent searchParams={props.searchParams} /></Suspense>;
}

async function ResetPasswordContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const locale = params.lang === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  return <AuthShell locale={locale} copy={messages.auth} mode="reset"><ResetPasswordForm email={params.email ?? ""} token={params.token ?? ""} locale={locale} copy={messages.auth} /></AuthShell>;
}
