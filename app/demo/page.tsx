import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { Dashboard } from "@/components/demo/Dashboard";
export default function Demo() {
  return <main><header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3"><Link href="/" className="font-serif text-xl tracking-tight">REVIO<span className="text-sage-600">.</span></Link><div className="flex items-center gap-2"><Link href="/demo/guide" className="flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs"><ClipboardList size={14}/> Investor guide</Link><Link href="/" className="flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs"><ArrowLeft size={14}/> Website</Link></div></div></header><Dashboard /></main>;
}
