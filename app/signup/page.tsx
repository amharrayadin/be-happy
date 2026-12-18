import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/auth-forms";

type SearchParams = Promise<{ lang?: string }>;

export default function SignupPage(props: { searchParams: SearchParams }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><SignupPageContent searchParams={props.searchParams} /></Suspense>;
}

async function SignupPageContent({ searchParams }: { searchParams: SearchParams }) {
  const locale = (await searchParams).lang === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  return <AuthShell locale={locale} copy={messages.auth} mode="signup"><SignupForm locale={locale} copy={messages.auth} /></AuthShell>;
}
