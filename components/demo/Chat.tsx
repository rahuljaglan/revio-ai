"use client";
import { useRef, useEffect, useState } from "react";
import { Loader2, Send, ListChecks, ShieldCheck } from "lucide-react";
import type { AgentResponse, FinancialProfile } from "@/lib/types";
import type { AgentTaskPlan } from "@/lib/agent/task-types";
import { api } from "@/lib/api/client";
import { AgentCardView } from "./AgentCards";
import { Button } from "@/components/ui";

const PROMPTS = [
  "Can I afford to buy a ₹50,000 iPhone this month?",
  "Manage my finances for December.",
  "Prepare my ₹25,000 rent payment.",
  "How can I maximize rewards on my monthly spending?",
  "Find ways I can save more money.",
];
type Msg =
  | { role: "user"; text: string }
  | { role: "agent"; res: AgentResponse }
  | { role: "plan"; plan: AgentTaskPlan }
  | { role: "notice"; text: string }
  | { role: "error"; text: string };

function normalizeResponse(value: unknown): AgentResponse | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { id?: unknown; text?: unknown; cards?: unknown };
  if (typeof candidate.text !== "string") return null;
  return { id: typeof candidate.id === "string" ? candidate.id : crypto.randomUUID(), text: candidate.text, cards: Array.isArray(candidate.cards) ? candidate.cards : [] } as AgentResponse;
}

function TaskPlanView({ plan }: { plan: AgentTaskPlan }) {
  return (
    <section className="rounded-xl border border-line bg-slate-50 p-3 text-sm" aria-label="REVIO task plan">
      <div className="mb-2 flex items-center gap-2 font-medium text-ink">
        <ListChecks size={16} /> Task plan
        <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] uppercase tracking-wide text-mute">{plan.category}</span>
      </div>
      <p className="mb-3 text-xs leading-5 text-mute">{plan.summary}</p>
      <ol className="space-y-2">
        {plan.steps.map((step, index) => (
          <li key={step.id} className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] text-mute">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="font-medium text-ink">{step.title}</div>
              <p className="text-xs leading-5 text-mute">{step.description}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className={step.executionAvailable ? "rounded bg-sage-50 px-1.5 py-0.5 text-[10px] text-sage-700" : "rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-800"}>
                  {step.executionAvailable ? "Planning step available" : "Integration needed"}
                </span>
                {step.requiresApproval && <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-800">Approval required</span>}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex items-start gap-2 border-t border-line pt-2 text-[11px] leading-4 text-mute">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Plan only. No external action, purchase, booking or payment has been performed.
      </div>
    </section>
  );
}

export function Chat({ profile }: { profile: FinancialProfile }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  async function send(rawText: string) {
    const text = rawText.trim();
    if (!text || busy) return;
    const history: { role: "user" | "assistant"; content: string }[] = [];
    for (const item of msgs) {
      if (item.role === "user") history.push({ role: "user", content: item.text });
      else if (item.role === "agent") history.push({ role: "assistant", content: item.res.text });
    }
    const recentHistory = history.slice(-10);
    setMsgs((current) => [...current, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      // Keep the core assistant usable if the optional planning endpoint is unavailable.
      const [result, taskResult] = await Promise.allSettled([
        api.sendMessage(text, profile, recentHistory),
        api.planTask(text),
      ]);
      const assistantResult = result.status === "fulfilled" ? result.value : { error: "REVIO couldn't reach the assistant service." };
      const normalized = normalizeResponse(assistantResult.data);
      const additions: Msg[] = normalized
        ? [{ role: "agent", res: normalized }]
        : [{ role: "error", text: assistantResult.error ?? "REVIO returned an unexpected response. Please try again." }];
      if (taskResult.status === "fulfilled" && taskResult.value.data) {
        additions.push({ role: "plan", plan: taskResult.value.data });
      } else {
        additions.push({ role: "notice", text: "The task planner is temporarily unavailable; the assistant response is shown above." });
      }
      setMsgs((current) => [...current, ...additions]);
    } catch {
      setMsgs((current) => [...current, { role: "error", text: "REVIO couldn't complete that request. Please try again." }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="flex h-[70vh] flex-col rounded-xl border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <span className="text-xs font-medium tracking-wide text-ink">REVIO AI ASSISTANT</span>
        <span className="rounded-full bg-sage-50 px-2.5 py-1 text-[11px] font-medium text-sage-700">Agent planning · Demo mode</span>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {msgs.length === 0 && <div>
          <p className="mb-3 text-sm text-mute">Ask REVIO about your demo finances, goals, bills or the wider ecosystem. REVIO will respond and map the steps needed. Responses use synthetic data and explainable demo logic.</p>
          <div className="flex flex-wrap gap-2">{PROMPTS.map((prompt) => <button key={prompt} onClick={() => send(prompt)} disabled={busy} className="rounded-lg border border-line px-3 py-2 text-left text-sm hover:bg-sage-50 disabled:opacity-50">{prompt}</button>)}</div>
        </div>}
        {msgs.map((message, index) => message.role === "user"
          ? <p key={index} className="ml-auto w-fit max-w-[85%] rounded-xl bg-ink px-4 py-2 text-sm text-paper">{message.text}</p>
          : message.role === "error"
            ? <p key={index} role="alert" className="text-sm text-red-700">{message.text}</p>
            : message.role === "notice"
              ? <p key={index} className="text-xs text-mute">{message.text}</p>
              : message.role === "plan"
                ? <div key={index} className="max-w-[96%]"><TaskPlanView plan={message.plan} /></div>
                : <div key={index} className="max-w-[92%] space-y-3"><p className="whitespace-pre-wrap text-sm">{message.res.text}</p>{message.res.cards.map((card, cardIndex) => <AgentCardView key={cardIndex} card={card} />)}</div>)}
        {busy && <p className="flex items-center gap-2 text-sm text-mute"><Loader2 size={14} className="animate-spin" />REVIO is thinking and planning…</p>}
        <div ref={end} />
      </div>
      <div className="flex gap-2 border-t border-line p-3">
        <input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void send(input); } }} placeholder="Ask REVIO…" aria-label="Message REVIO" className="flex-1 rounded-lg border border-line px-3 py-2 text-sm" />
        <Button onClick={() => void send(input)} disabled={busy} aria-label="Send"><Send size={16} /></Button>
      </div>
    </div>
  );
}
