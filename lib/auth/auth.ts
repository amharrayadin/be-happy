import "server-only";
import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { compare } from "bcryptjs";
import { credentialsSchema } from "@/lib/validation/auth";
import { prisma8Adapter } from "@/lib/auth/prisma8-adapter";
import { db } from "@/src/prisma/db";
import { checkAuthRequestLimit } from "@/lib/auth/rate-limit";

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: {
      email: { type: "email" },
      password: { type: "password" },
    },
    async authorize(credentials, request) {
      const parsed = credentialsSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const withinLimit = await checkAuthRequestLimit(
        "login",
        parsed.data.email,
        request.headers,
        8,
        40,
      );
      if (!withinLimit) return null;

      const user = await db.orm.public.User
        .select("id", "email", "name", "emailVerified", "passwordHash")
        .first({ email: parsed.data.email });

      if (!user?.passwordHash || !user.emailVerified) return null;
      if (!(await compare(parsed.data.password, user.passwordHash))) return null;

      return { id: user.id, email: user.email, name: user.name };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: false,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: prisma8Adapter,
  providers,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      if (!user.id) return;
      const preferences = await db.orm.public.User.select("locale", "theme").first({ id: user.id });
      if (!preferences) return;
      const cookieStore = await cookies();
      cookieStore.set("NEXT_LOCALE", preferences.locale === "id" ? "id" : "en", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
      const theme = preferences.theme === "light" || preferences.theme === "dark" ? preferences.theme : "system";
      cookieStore.set("be-happy-theme", theme, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    },
  },
});
