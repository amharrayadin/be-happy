import { Link } from "@/src/i18n/navigation";

type Locale = "en" | "id";
type Href = "/" | "/login" | "/signup" | "/forgot-password" | "/reset-password" | "/privacy" | "/terms" | "/home";

export function LanguageSwitcher({ locale, href, label, englishName, indonesianName }: {
  locale: Locale;
  href: Href;
  label: string;
  englishName: string;
  indonesianName: string;
}) {
  return <nav className="language-switcher" aria-label={label}>
    <Link href={href} locale="en" aria-label={englishName} aria-current={locale === "en" ? "page" : undefined}>EN</Link>
    <Link href={href} locale="id" aria-label={indonesianName} aria-current={locale === "id" ? "page" : undefined}>ID</Link>
  </nav>;
}
