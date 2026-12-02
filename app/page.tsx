import Link from "next/link";
import { ShieldCheck, Sparkles, Wallet, Receipt, PiggyBank, Gift } from "lucide-react";
import { Card } from "@/components/ui";
const steps = [["Connect", "Link your accounts through a regulated provider (backend integration pending)."], ["Understand", "REVIO reads your income, bills and spending to see your real position."], ["Act", "Ask in plain language. REVIO prepares the action and waits for your approval."]];
const features = [[Wallet, "Affordability checks", "Know what is safe to spend before you buy."], [Receipt, "Bills and payments", "Prepared for review, never sent without you."], [PiggyBank, "Savings goals", "Automatic plans that fit your cash flow."], [Gift, "Rewards", "Route spending to earn more of what you already spend."]] as const;
export default function Home() {
  return (
    <main>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5"><span className="font-serif text-2xl">REVIO</span>
        <nav className="flex items-center gap-5 text-sm"><a href="#how" className="hidden text-mute sm:block">How it works</a><a href="#security" className="hidden text-mute sm:block">Security</a><a href="#investors" className="hidden text-mute sm:block">Investors</a><Link href="/demo" className="rounded-lg bg-ink px-4 py-2 text-paper">Try the demo</Link></nav></header>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div><h1 className="font-serif text-4xl leading-tight md:text-6xl">Your AI Financial Agent</h1>
          <p className="mt-5 max-w-md text-lg text-mute">One intelligent platform to understand, manage and execute your everyday financial life.</p>
          <div className="mt-8 flex gap-3"><Link href="/demo" className="rounded-lg bg-ink px-5 py-3 text-paper">Try the demo</Link><a href="#investors" className="rounded-lg border border-line px-5 py-3">Investor contact</a></div></div>
        <Card className="space-y-3 bg-sage-50"><p className="text-sm text-mute">Demo conversation</p><p className="ml-auto w-fit rounded-xl bg-ink px-4 py-2 text-sm text-paper">Prepare my ₹25,000 rent payment.</p>
          <div className="rounded-xl border border-line bg-white p-4 text-sm"><p className="font-medium">Review payment · DEMO</p><p className="text-mute">₹25,000 to Demo Landlord. Waiting for your approval.</p></div></Card>
      </section>
      <section id="how" className="mx-auto max-w-6xl px-4 py-14"><h2 className="font-serif text-3xl">How REVIO works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">{steps.map(([t, d], i) => <li key={t}><Card><p className="text-sm text-sage-700">Step {i + 1}</p><h3 className="mt-1 font-medium">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></Card></li>)}</ol></section>
      <section className="mx-auto max-w-6xl px-4 py-14"><h2 className="font-serif text-3xl">What it does</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">{features.map(([Icon, t, d]) => <Card key={t}><Icon size={20} className="text-sage-700" /><h3 className="mt-3 font-medium">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></Card>)}</div></section>
      <section className="mx-auto max-w-6xl px-4 py-14"><Card className="bg-sage-50"><Sparkles size={20} className="text-sage-700" /><h2 className="mt-3 font-serif text-3xl">Financial autopilot</h2>
        <p className="mt-2 max-w-2xl text-mute">Set the rules once: bill reminders, savings transfers, spending limits. REVIO prepares each step and asks before anything moves.</p></Card></section>
      <section id="security" className="mx-auto max-w-6xl px-4 py-14"><ShieldCheck size={22} className="text-sage-700" /><h2 className="mt-3 font-serif text-3xl">You stay in control</h2>
        <p className="mt-2 max-w-2xl text-mute">Every payment needs your explicit approval. You can review, change or cancel any action. This site shows synthetic data only.</p></section>
      <section id="investors" className="border-t border-line"><div className="mx-auto max-w-6xl px-4 py-14"><h2 className="font-serif text-3xl">Investor contact</h2>
        <p className="mt-2 text-mute">Talk to the founders about REVIO.</p><a href="mailto:investors@example.com" className="mt-4 inline-block rounded-lg bg-ink px-5 py-3 text-paper">Email the team</a>
        <p className="mt-2 text-xs text-mute">Placeholder address: replace before launch.</p></div></section>
    </main>
  );
}
