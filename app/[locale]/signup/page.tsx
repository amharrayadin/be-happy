import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/auth-forms";

export default function SignupPage(props: { params: Promise<{ locale: string }> }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><SignupPageContent params={props.params} /></Suspense>;
}

async function SignupPageContent({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  return <AuthShell locale={locale} copy={messages.auth} mode="signup"><SignupForm locale={locale} copy={messages.auth} /></AuthShell>;
}
