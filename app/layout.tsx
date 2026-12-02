import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "REVIO — Your AI-powered financial + lifestyle ecosystem",
  description: "One connected platform for household payments, rewards, neighborhood experiences and smarter financial decisions.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="font-sans">{children}</body></html>;
}
