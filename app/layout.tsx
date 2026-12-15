import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "REVIO — Personal intelligence for everyday life",
  description: "An AI-led everyday financial and lifestyle ecosystem. Explore the REVIO interactive investor prototype.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="font-sans">{children}</body></html>;
}
