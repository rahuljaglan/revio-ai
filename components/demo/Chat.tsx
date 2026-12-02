"use client";
import { useRef, useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import type { AgentResponse, FinancialProfile } from "@/lib/types";
import { api } from "@/lib/api/client";
import { AgentCardView } from "./AgentCards";
import { Button } from "@/components/ui";

const PROMPTS = ["Can I afford to buy a ₹50,000 iPhone this month?", "Manage my finances for December.", "Prepare my ₹25,000 rent payment.", "How can I maximize rewards on my monthly spending?", "Find ways I can save more money."];
type Msg = { role: "user"; text: string } | { role: "agent"; res: AgentResponse } | { role: "error"; text: string };

export function Chat({ profile }: { profile: FinancialProfile }) {
  const [msgs, setMsgs] = useState<Msg[]>([]); const [input, setInput] = useState(""); const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [msgs, busy]);
  async function send(text: string) {
    if (!text.trim() || busy) return;
    setMsgs((m) => [...m, { role: "user", text }]); setInput(""); setBusy(true);
    const r = await api.sendMessage(text, profile); setBusy(false);
    setMsgs((m) => [...m, r.data ? { role: "agent", res: r.data } : { role: "error", text: r.error ?? "Something went wrong." }]);
  }
  return (
    <div className="flex h-[70vh] flex-col rounded-xl border border-line bg-white">
      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {msgs.length === 0 && <div><p className="mb-3 text-sm text-mute">Ask REVIO about the demo profile. Try one:</p>
          <div className="flex flex-wrap gap-2">{PROMPTS.map((p) => <button key={p} onClick={() => send(p)} className="rounded-lg border border-line px-3 py-2 text-left text-sm hover:bg-sage-50">{p}</button>)}</div></div>}
        {msgs.map((m, i) => m.role === "user" ? <p key={i} className="ml-auto w-fit max-w-[85%] rounded-xl bg-ink px-4 py-2 text-sm text-paper">{m.text}</p>
          : m.role === "error" ? <p key={i} role="alert" className="text-sm text-red-700">{m.text}</p>
          : <div key={i} className="max-w-[92%] space-y-3"><p className="text-sm">{m.res.text}</p>{m.res.cards.map((c, j) => <AgentCardView key={j} card={c} />)}</div>)}
        {busy && <p className="flex items-center gap-2 text-sm text-mute"><Loader2 size={14} className="animate-spin" />REVIO is working through your numbers…</p>}
        <div ref={end} />
      </div>
      <div className="flex gap-2 border-t border-line p-3">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} placeholder="Ask REVIO…" aria-label="Message REVIO" className="flex-1 rounded-lg border border-line px-3 py-2 text-sm" />
        <Button onClick={() => send(input)} disabled={busy} aria-label="Send"><Send size={16} /></Button>
      </div>
    </div>
  );
}
