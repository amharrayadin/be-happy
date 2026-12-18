import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

type SearchParams = Promise<{ email?: string; token?: string }>;

export default function ResetPasswordPage(props: { params: Promise<{ locale: string }>; searchParams: SearchParams }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><ResetPasswordContent params={props.params} searchParams={props.searchParams} /></Suspense>;
}

async function ResetPasswordContent({ searchParams, params: routeParams }: { searchParams: SearchParams; params: Promise<{ locale: string }> }) {
  const search = await searchParams;
  const locale = (await routeParams).locale === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  return <AuthShell locale={locale} copy={messages.auth} mode="reset"><ResetPasswordForm email={search.email ?? ""} token={search.token ?? ""} locale={locale} copy={messages.auth} /></AuthShell>;
}
