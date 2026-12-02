import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    paper: "#FAFAF8", ink: "#1F2123", mute: "#6B6F72", line: "#E6E6E1",
    sage: { 50: "#F1F5F2", 100: "#E1EAE4", 300: "#A9BFB0", 500: "#7C9A86", 700: "#4E6B5A" } },
    fontFamily: { sans: ["ui-sans-serif","-apple-system","Inter","Segoe UI","sans-serif"], serif: ["ui-serif","Georgia","serif"] } } },
  plugins: [],
} satisfies Config;
