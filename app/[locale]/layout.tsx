import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { routing } from "@/src/i18n/routing";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemePreferenceProvider } from "@/components/theme/theme-preference-provider";
import "../globals.css";

export const metadata: Metadata = {
  title: "Be Happy — keep the good close",
  description: "A gentle place to collect the moments that made your week brighter.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <Suspense fallback={<ThemeProvider>{children}</ThemeProvider>}>
            <ThemePreferenceProvider>{children}</ThemePreferenceProvider>
          </Suspense>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
