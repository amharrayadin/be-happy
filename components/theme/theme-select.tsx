"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { saveThemePreferenceAction } from "@/lib/profile/actions";

const subscribeToNothing = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

const choices = [
  { value: "system", Icon: Monitor },
  { value: "light", Icon: Sun },
  { value: "dark", Icon: Moon },
] as const;

export function ThemeSelect({ label, systemLabel, lightLabel, darkLabel, initialTheme }: {
  label: string;
  systemLabel: string;
  lightLabel: string;
  darkLabel: string;
  initialTheme?: "system" | "light" | "dark";
}) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeToNothing, getMountedSnapshot, getServerSnapshot);

  useEffect(() => {
    if (initialTheme) setTheme(initialTheme);
  }, [initialTheme, setTheme]);

  const selected = mounted ? theme ?? "system" : "system";
  const labels = { system: systemLabel, light: lightLabel, dark: darkLabel };

  return <div className="theme-switcher" role="group" aria-label={label}>
    {choices.map(({ value, Icon }) => <button
      key={value}
      className="theme-switcher-button"
      type="button"
      aria-label={labels[value]}
      title={labels[value]}
      aria-pressed={selected === value}
      onClick={() => {
        if (selected === value) return;
        setTheme(value);
        void saveThemePreferenceAction(value);
      }}
    ><Icon size={17} strokeWidth={1.9} aria-hidden="true" /></button>)}
  </div>;
}
