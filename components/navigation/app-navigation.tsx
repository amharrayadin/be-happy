import { CalendarDays, House, NotebookPen, UserRound } from "lucide-react";
import { Link } from "@/src/i18n/navigation";

type Destination = "home" | "notes" | "calendar" | "profile";

export function AppNavigation({
  locale,
  active,
  labels,
}: {
  locale: string;
  active: Destination;
  labels: { home: string; notes: string; calendar: string; profile: string; navigation: string };
}) {
  const items = [
    { id: "home", href: "/home", label: labels.home, Icon: House },
    { id: "notes", href: "/notes", label: labels.notes, Icon: NotebookPen },
    { id: "calendar", href: "/calendar", label: labels.calendar, Icon: CalendarDays },
    { id: "profile", href: "/profile", label: labels.profile, Icon: UserRound },
  ] as const;

  return (
    <nav className="app-navigation" aria-label={labels.navigation}>
      {items.map(({ id, href, label, Icon }) => (
        <Link key={id} href={href} locale={locale} aria-current={active === id ? "page" : undefined}>
          <Icon aria-hidden="true" size={20} strokeWidth={active === id ? 2.4 : 1.9} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
