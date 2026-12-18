"use client";

import { useActionState } from "react";
import { Link } from "@/src/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { forgotPasswordAction, googleLoginAction, loginAction, resetPasswordAction, signupAction } from "@/lib/auth/actions";
import type { AuthFormState } from "@/lib/auth/actions";

type Copy = typeof import("@/messages/en.json").auth;

function Message({ state, copy }: { state: AuthFormState; copy: Copy }) {
  if (!state.message) return null;
  return <p className="auth-message" role="status">{copy[state.message]}</p>;
}

export function SignupForm({ locale, copy }: { locale: "en" | "id"; copy: Copy }) {
  const [state, action, pending] = useActionState(signupAction, {});

  return (
    <form action={action} className="auth-form">
      <input type="hidden" name="locale" value={locale} />
      <label>{copy.name}<input name="name" autoComplete="name" required maxLength={80} /></label>
      <label>{copy.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>{copy.password}<input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /><span className="field-hint">{copy.passwordHint}</span></label>
      <Message state={state} copy={copy} />
      <button className="button button-primary auth-submit" type="submit" disabled={pending} aria-busy={pending}>{pending ? copy.pending : copy.signup}<ArrowUpRight size={16} /></button>
    </form>
  );
}

export function LoginForm({ locale, copy, googleEnabled }: { locale: "en" | "id"; copy: Copy; googleEnabled: boolean }) {
  const [state, action, pending] = useActionState(loginAction, {});

  return (
    <div className="auth-options">
      {googleEnabled && <form action={googleLoginAction}><input type="hidden" name="locale" value={locale} /><button className="button button-google" type="submit">{copy.continueGoogle}<ArrowUpRight size={16} /></button></form>}
      {googleEnabled && <div className="auth-divider"><span />{copy.orEmail}<span /></div>}
      <form action={action} className="auth-form">
        <input type="hidden" name="locale" value={locale} />
        <label>{copy.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>{copy.password}<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
        <Link className="forgot-link" href="/forgot-password" locale={locale}>{copy.forgotPassword}</Link>
        <Message state={state} copy={copy} />
        <button className="button button-primary auth-submit" type="submit" disabled={pending} aria-busy={pending}>{pending ? copy.pending : copy.login}<ArrowUpRight size={16} /></button>
      </form>
    </div>
  );
}

export function ForgotPasswordForm({ copy }: { copy: Copy }) {
  const [state, action, pending] = useActionState(forgotPasswordAction, {});
  return (
    <form action={action} className="auth-form">
      <label>{copy.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <Message state={state} copy={copy} />
      <button className="button button-primary auth-submit" type="submit" disabled={pending} aria-busy={pending}>{pending ? copy.pending : copy.sendReset}<ArrowUpRight size={16} /></button>
    </form>
  );
}

export function ResetPasswordForm({ email, token, locale, copy }: { email: string; token: string; locale: "en" | "id"; copy: Copy }) {
  const [state, action, pending] = useActionState(resetPasswordAction, {});
  return (
    <form action={action} className="auth-form">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={token} />
      <label>{copy.password}<input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /><span className="field-hint">{copy.passwordHint}</span></label>
      <Message state={state} copy={copy} />
      {state.message === "passwordUpdated" ? <Link className="button button-primary auth-submit" href="/login" locale={locale}>{copy.login}</Link> : <button className="button button-primary auth-submit" type="submit" disabled={pending} aria-busy={pending}>{pending ? copy.pending : copy.updatePassword}<ArrowUpRight size={16} /></button>}
    </form>
  );
}
