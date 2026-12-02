import type { ReactNode } from "react";
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) =>
  <div className={`rounded-xl border border-line bg-white p-5 ${className}`}>{children}</div>;
export const Badge = ({ children, tone = "sage" }: { children: ReactNode; tone?: "sage" | "amber" | "gray" }) =>
  <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${tone === "sage" ? "bg-sage-100 text-sage-700" : tone === "amber" ? "bg-amber-100 text-amber-800" : "bg-line text-mute"}`}>{children}</span>;
export const Button = ({ children, variant = "primary", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) =>
  <button {...p} className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${variant === "primary" ? "bg-ink text-paper hover:bg-black" : "border border-line hover:bg-sage-50"}`}>{children}</button>;
export const Empty = ({ text }: { text: string }) => <p className="py-8 text-center text-sm text-mute">{text}</p>;
