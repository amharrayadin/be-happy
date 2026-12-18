import { Suspense } from "react";
import { logoutAction } from "@/lib/auth/actions";
import { auth } from "@/lib/auth/auth";
import { db } from "@/src/prisma/db";
import en from "@/messages/en.json";
import id from "@/messages/id.json";
import { redirect } from "next/navigation";

export default function HomePage() {
  return <Suspense fallback={<main className="home-page" aria-busy="true" />}><AuthenticatedHome /></Suspense>;
}

async function AuthenticatedHome() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const user = await db.orm.public.User.select("locale").first({ id: session.user.id });
  const locale = user?.locale === "id" ? "id" : "en";
  const copy = (locale === "id" ? id : en).home;

  return (
    <main className="home-page" lang={locale}>
      <header className="home-header shell">
        <a className="wordmark" href={`/?lang=${locale}`}><span className="brand-mark">♥</span><span>be happy<span className="wordmark-dot">.</span></span></a>
        <form action={logoutAction}><button className="home-signout" type="submit">{copy.signOut}</button></form>
      </header>
      <section className="home-welcome shell">
        <span className="auth-kicker">✳ be happy</span>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
        {session.user.email && <span className="home-identity">{copy.signedInAs} {session.user.email}</span>}
        <div className="home-sparkle" aria-hidden="true">✿</div>
      </section>
    </main>
  );
}
