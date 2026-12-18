"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribeToNothing = () => () => {};
const getMountedSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSelect({
  label,
  systemLabel,
  lightLabel,
  darkLabel,
}: {
  label: string;
  systemLabel: string;
  lightLabel: string;
  darkLabel: string;
}) {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeToNothing, getMountedSnapshot, getServerSnapshot);

  return (
    <label className="theme-select-label">
      <span className="sr-only">{label}</span>
      <select
        className="theme-select"
        aria-label={label}
        value={mounted ? theme ?? "system" : "system"}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">{systemLabel}</option>
        <option value="light">{lightLabel}</option>
        <option value="dark">{darkLabel}</option>
      </select>
    </label>
  );
}
