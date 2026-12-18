import { notFound } from "next/navigation";
import { LegalPage } from "@/components/legal/legal-page";
import { routing } from "@/src/i18n/routing";
import en from "@/messages/en.json";
import id from "@/messages/id.json";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "en" | "id")) notFound();
  const language = locale as "en" | "id";
  return <LegalPage locale={language} copy={(language === "id" ? id : en).legal} kind="privacy" />;
}
