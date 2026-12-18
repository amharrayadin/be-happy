import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Be Happy — keep the good close",
  description: "A gentle place to collect the moments that made your week brighter.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
