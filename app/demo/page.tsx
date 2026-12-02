import Link from "next/link";
import { Dashboard } from "@/components/demo/Dashboard";
export default function Demo() {
  return <main><header className="border-b border-line"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4"><Link href="/" className="font-serif text-xl">REVIO</Link><span className="text-sm text-mute">Interactive demo</span></div></header><Dashboard /></main>;
}
