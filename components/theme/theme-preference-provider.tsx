import { cookies } from "next/headers";
import { ThemeProvider } from "@/components/theme/theme-provider";

export async function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const savedTheme = (await cookies()).get("be-happy-theme")?.value;
  const defaultTheme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : "system";
  return <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>;
}
