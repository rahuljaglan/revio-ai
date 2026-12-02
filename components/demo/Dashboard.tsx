"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { FinancialProfile } from "@/lib/types";
import { api } from "@/lib/api/client";
import { billsTotal, healthScore, inr, monthlySpending, safeToSpend, spendingByCategory } from "@/lib/finance/calc";
import { Badge, Button, Card, Empty } from "@/components/ui";
import { Chat } from "./Chat";

const TABS = ["Overview", "AI Assistant", "Financial Health", "Bills", "Spending", "Savings Goals", "Rewards", "Transactions"] as const;
type Tab = (typeof TABS)[number];
const Stat = ({ label, value }: { label: string; value: string }) => <Card><p className="text-sm text-mute">{label}</p><p className="mt-1 text-2xl font-medium">{value}</p></Card>;
const Bar = ({ pct }: { pct: number }) => <div className="h-2 rounded bg-line"><div className="h-2 rounded bg-sage-500" style={{ width: `${Math.min(100, pct)}%` }} /></div>;

export function Dashboard() {
  const [p, setP] = useState<FinancialProfile>(); const [err, setErr] = useState(""); const [tab, setTab] = useState<Tab>("Overview");
  const load = () => { setErr(""); api.getProfile().then((r) => (r.data ? setP(r.data) : setErr(r.error ?? "Failed"))); };
  useEffect(load, []);
  if (err) return <div className="p-10 text-center"><p role="alert" className="mb-3 text-sm text-red-700">{err}</p><Button onClick={load}>Retry</Button></div>;
  if (!p) return <p className="flex items-center justify-center gap-2 p-10 text-sm text-mute"><Loader2 className="animate-spin" size={16} />Loading demo profile…</p>;
  const cats = spendingByCategory(p), spend = monthlySpending(p), top = cats[0]?.value || 1;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-2"><Badge tone="amber">DEMO</Badge><span className="text-sm text-mute">{p.label}. Synthetic data, not connected to any bank.</span></div>
      <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-line" aria-label="Dashboard sections">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} aria-current={tab === t} className={`whitespace-nowrap px-3 py-2 text-sm ${tab === t ? "border-b-2 border-sage-500 font-medium" : "text-mute"}`}>{t}</button>)}
      </nav>
      {tab === "Overview" && <div className="space-y-4"><div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Monthly income" value={inr(p.monthlyIncome)} /><Stat label="Available balance" value={inr(p.availableBalance)} /><Stat label="Monthly spending" value={inr(spend)} /><Stat label="Safe to spend" value={inr(safeToSpend(p))} /></div>
        <div className="grid gap-4 md:grid-cols-2"><Card><h3 className="mb-3 font-medium">Spending breakdown</h3>{cats.map((c) => <div key={c.label} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span>{c.label}</span><span>{inr(c.value)}</span></div><Bar pct={(c.value / top) * 100} /></div>)}</Card>
          <Card><h3 className="mb-3 font-medium">Upcoming bills</h3>{p.bills.map((b) => <div key={b.id} className="flex justify-between py-1.5 text-sm"><span>{b.name} <span className="text-mute">· {b.dueDate}</span></span><span>{inr(b.amount)}</span></div>)}</Card></div></div>}
      {tab === "AI Assistant" && <Chat profile={p} />}
      {tab === "Financial Health" && <Card><p className="text-sm text-mute">Health score</p><p className="text-4xl font-medium">{healthScore(p)}<span className="text-base text-mute"> / 100</span></p><div className="my-3"><Bar pct={healthScore(p)} /></div><p className="text-sm text-mute">Based on savings rate and months of cover. Formula lives in lib/finance/calc.ts and will be replaced by the backend score.</p></Card>}
      {tab === "Bills" && <Card>{p.bills.length ? p.bills.map((b) => <div key={b.id} className="flex items-center justify-between border-b border-line py-3 text-sm last:border-0"><span>{b.name}<span className="block text-xs text-mute">Due {b.dueDate}</span></span><span className="flex items-center gap-3">{inr(b.amount)}<Badge tone={b.autopay ? "sage" : "gray"}>{b.autopay ? "Autopay" : "Manual"}</Badge></span></div>) : <Empty text="No bills yet." />}<p className="mt-3 text-xs text-mute">Total due: {inr(billsTotal(p))}</p></Card>}
      {tab === "Spending" && <Card>{cats.length ? cats.map((c) => <div key={c.label} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span>{c.label}</span><span>{inr(c.value)}</span></div><Bar pct={(c.value / spend) * 100 * 2} /></div>) : <Empty text="No spending recorded." />}</Card>}
      {tab === "Savings Goals" && <div className="grid gap-4 md:grid-cols-2">{p.goals.length ? p.goals.map((g) => <Card key={g.id}><div className="mb-2 flex justify-between text-sm"><span className="font-medium">{g.name}</span><span>{inr(g.saved)} / {inr(g.target)}</span></div><Bar pct={(g.saved / g.target) * 100} /></Card>) : <Empty text="Create your first goal." />}</div>}
      {tab === "Rewards" && <Card><h3 className="font-medium">Rewards</h3><p className="mt-1 text-sm text-mute">Ask the assistant “How can I maximize rewards on my monthly spending?” for a category-by-category plan.</p><Button variant="ghost" onClick={() => setTab("AI Assistant")}>Open assistant</Button></Card>}
      {tab === "Transactions" && <Card>{p.transactions.length ? p.transactions.map((t) => <div key={t.id} className="flex justify-between border-b border-line py-2.5 text-sm last:border-0"><span>{t.merchant}<span className="block text-xs text-mute">{t.category} · {t.date}</span></span><span>−{inr(t.amount)}</span></div>) : <Empty text="No transactions yet." />}</Card>}
    </div>
  );
}
