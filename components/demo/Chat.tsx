"use client";
import { useRef, useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import type { AgentResponse, FinancialProfile } from "@/lib/types";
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
  | { role: "error"; text: string };

function normalizeResponse(value: unknown): AgentResponse | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { id?: unknown; text?: unknown; cards?: unknown };
  if (typeof candidate.text !== "string") return null;
  return {
    id: typeof candidate.id === "string" ? candidate.id : crypto.randomUUID(),
    text: candidate.text,
    cards: Array.isArray(candidate.cards) ? candidate.cards : [],
  } as AgentResponse;
}

export function Chat({ profile }: { profile: FinancialProfile }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy]);

  async function send(rawText: string) {
    const text = rawText.trim();
    if (!text || busy) return;

    setMsgs((current) => [...current, { role: "user", text }]);
    setInput("");
    setBusy(true);

    try {
      const result = await api.sendMessage(text, profile);
      const normalized = normalizeResponse(result.data);
      if (normalized) {
        setMsgs((current) => [...current, { role: "agent", res: normalized }]);
      } else {
        setMsgs((current) => [
          ...current,
          { role: "error", text: result.error ?? "REVIO returned an unexpected response. Please try again." },
        ]);
      }
    } catch {
      setMsgs((current) => [
        ...current,
        { role: "error", text: "REVIO couldn't complete that request. Please try again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[70vh] flex-col rounded-xl border border-line bg-white">
      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {msgs.length === 0 && (
          <div>
            <p className="mb-3 text-sm text-mute">Ask REVIO about the demo profile. Try one:</p>
            <div className="flex flex-wrap gap-2">
              {PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => send(prompt)}
                  disabled={busy}
                  className="rounded-lg border border-line px-3 py-2 text-left text-sm hover:bg-sage-50 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((message, index) =>
          message.role === "user" ? (
            <p key={index} className="ml-auto w-fit max-w-[85%] rounded-xl bg-ink px-4 py-2 text-sm text-paper">
              {message.text}
            </p>
          ) : message.role === "error" ? (
            <p key={index} role="alert" className="text-sm text-red-700">
              {message.text}
            </p>
          ) : (
            <div key={index} className="max-w-[92%] space-y-3">
              <p className="whitespace-pre-wrap text-sm">{message.res.text}</p>
              {message.res.cards.map((card, cardIndex) => (
                <AgentCardView key={cardIndex} card={card} />
              ))}
            </div>
          ),
        )}
        {busy && (
          <p className="flex items-center gap-2 text-sm text-mute">
            <Loader2 size={14} className="animate-spin" />
            REVIO is working through your numbers…
          </p>
        )}
        <div ref={end} />
      </div>
      <div className="flex gap-2 border-t border-line p-3">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void send(input);
            }
          }}
          placeholder="Ask REVIO…"
          aria-label="Message REVIO"
          className="flex-1 rounded-lg border border-line px-3 py-2 text-sm"
        />
        <Button onClick={() => void send(input)} disabled={busy} aria-label="Send">
          <Send size={16} />
        </Button>
      </div>
    </div>
  );
}
