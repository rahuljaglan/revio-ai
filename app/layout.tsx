import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "REVIO — Your AI Financial Agent", description: "One intelligent platform to understand, manage and execute your everyday financial life." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="font-sans">{children}</body></html>;
}
