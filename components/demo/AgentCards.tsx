"use client";
import { useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import type { AgentCard, PaymentAction, Row } from "@/lib/types";
import { Badge, Button, Card } from "@/components/ui";
import { inr } from "@/lib/finance/calc";
import { api } from "@/lib/api/client";

const Rows = ({ rows }: { rows: Row[] }) => (
  <dl className="divide-y divide-line text-sm">
    {rows.map((r) => <div key={r.label} className="flex justify-between py-2"><dt className="text-mute">{r.label}</dt><dd className={r.value < 0 ? "text-mute" : "font-medium"}>{r.value < 0 ? "−" : ""}{inr(Math.abs(r.value))}</dd></div>)}
  </dl>
);
function Payment({ initial }: { initial: PaymentAction }) {
  const [a, setA] = useState(initial); const [err, setErr] = useState("");
  async function approve() {
    setA({ ...a, status: "processing" }); setErr("");
    const r = await api.approveAction(a);
    if (r.data) setA(r.data); else { setA({ ...a, status: "pending_approval" }); setErr(r.error ?? "Failed"); }
  }
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between"><h4 className="font-medium">Review payment</h4><Badge tone="amber">DEMO</Badge></div>
      <Rows rows={[{ label: "Amount", value: a.amount }]} />
      <p className="flex justify-between py-2 text-sm"><span className="text-mute">Recipient</span>{a.recipient}</p>
      <p className="flex justify-between py-2 text-sm"><span className="text-mute">Method</span>{a.method}</p>
      {a.status === "pending_approval" && <><div className="mt-3 flex gap-2"><Button onClick={approve}>Approve payment</Button><Button variant="ghost" onClick={() => setA({ ...a, status: "rejected" })}>Cancel</Button></div>
        <p className="mt-3 flex items-center gap-1 text-xs text-mute"><ShieldCheck size={14} />Nothing moves without your approval.</p></>}
      {a.status === "processing" && <p className="mt-3 flex items-center gap-2 text-sm"><Loader2 size={16} className="animate-spin" />Processing simulated payment…</p>}
      {a.status === "completed_demo" && <p className="mt-3 flex items-center gap-2 text-sm text-sage-700"><CheckCircle2 size={16} />Demo transaction complete. No real money moved.</p>}
      {a.status === "rejected" && <p className="mt-3 text-sm text-mute">Cancelled. No payment was made.</p>}
      {err && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}
    </Card>
  );
}
export function AgentCardView({ card }: { card: AgentCard }) {
  switch (card.type) {
    case "affordability": return (
      <Card><div className="mb-2 flex items-center justify-between"><h4 className="font-medium">Can you afford {inr(card.price)}?</h4>
        <Badge tone={card.verdict === "yes" ? "sage" : card.verdict === "caution" ? "amber" : "gray"}>{card.verdict === "yes" ? "Yes" : card.verdict === "caution" ? "Tight" : "Not now"}</Badge></div>
        <Rows rows={card.rows} /></Card>);
    case "breakdown": return (<Card><h4 className="mb-2 font-medium">{card.title}</h4><Rows rows={card.rows} />{card.note && <p className="mt-3 text-xs text-mute">{card.note}</p>}</Card>);
    case "tips": return (<Card><h4 className="mb-2 font-medium">{card.title}</h4><ul className="space-y-3">{card.items.map((i) => (
      <li key={i.title} className="text-sm"><div className="flex justify-between"><span className="font-medium">{i.title}</span>{i.impact > 0 && <span className="text-sage-700">+{inr(i.impact)}</span>}</div><p className="text-mute">{i.detail}</p></li>))}</ul></Card>);
    case "action": return <Payment initial={card.action} />;
  }
}
