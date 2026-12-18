"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { saveThemePreferenceAction } from "@/lib/profile/actions";

const subscribeToNothing = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSelect({
  label,
  systemLabel,
  lightLabel,
  darkLabel,
  initialTheme,
}: {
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

  return (
    <label className="theme-select-label">
      <span className="sr-only">{label}</span>
      <select
        className="theme-select"
        aria-label={label}
        value={mounted ? theme ?? "system" : "system"}
        onChange={(event) => {
          const value = event.target.value;
          setTheme(value);
          void saveThemePreferenceAction(value);
        }}
      >
        <option value="system">{systemLabel}</option>
        <option value="light">{lightLabel}</option>
        <option value="dark">{darkLabel}</option>
      </select>
    </label>
  );
}
