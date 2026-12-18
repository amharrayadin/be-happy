import { Suspense } from "react";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";

export default function ForgotPasswordPage(props: { params: Promise<{ locale: string }> }) {
  return <Suspense fallback={<main className="auth-page" aria-busy="true" />}><ForgotPasswordContent params={props.params} /></Suspense>;
}

async function ForgotPasswordContent({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale === "id" ? "id" : "en";
  const messages = locale === "id" ? id : en;
  return <AuthShell locale={locale} copy={messages.auth} mode="forgot"><ForgotPasswordForm copy={messages.auth} /></AuthShell>;
}
