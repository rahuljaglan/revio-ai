import type { AgentResponse, FinancialProfile, PaymentAction } from "@/lib/types";
import { affordability, billsTotal, inr, spendingByCategory, safeToSpend } from "@/lib/finance/calc";
const id = () => Math.random().toString(36).slice(2, 9);
// Stand-in for POST /v1/agent/messages. Keyword routing only; real logic lives in the backend.
export function mockAgent(msg: string, p: FinancialProfile): AgentResponse {
  const q = msg.toLowerCase();
  if (q.includes("iphone") || q.includes("afford")) {
    const a = affordability(p, 50000);
    return { id: id(), text: a.verdict === "no" ? "Not comfortably this month." : "Yes, with some room to spare. Here is the math.", cards: [{ type: "affordability", verdict: a.verdict, price: 50000, safeToSpend: a.safeToSpend,
      rows: [{ label: "Available balance", value: p.availableBalance }, { label: "Upcoming bills", value: -billsTotal(p) }, { label: "Safety buffer", value: -10000 }, { label: "After iPhone", value: a.after }] }] };
  }
  if (q.includes("rent")) {
    const action: PaymentAction = { id: id(), kind: "rent_payment", amount: 25000, recipient: "Demo Landlord (synthetic)", method: "Demo bank transfer", status: "pending_approval", isDemo: true };
    return { id: id(), text: "I prepared your rent payment. Nothing is sent until you approve.", cards: [{ type: "action", action }] };
  }
  if (q.includes("december") || q.includes("manage")) {
    return { id: id(), text: "Here is your December plan.", cards: [{ type: "breakdown", title: "December cash plan",
      rows: [{ label: "Income", value: p.monthlyIncome }, { label: "Bills", value: -billsTotal(p) }, { label: "Typical spending", value: -32000 }, { label: "Move to savings", value: 20000 }],
      note: `Safe to spend after bills and buffer: ${inr(safeToSpend(p))}.` }] };
  }
  if (q.includes("reward")) {
    return { id: id(), text: "Routing spend to the right cards could add rewards.", cards: [{ type: "breakdown", title: "Spend by category", rows: spendingByCategory(p) },
      { type: "tips", title: "Reward moves", items: [{ title: "Groceries on your grocery-rewards card", detail: "Largest category this month.", impact: 220 }, { title: "Pay the card bill in full by Dec 18", detail: "Avoids interest that cancels rewards.", impact: 0 }] }] };
  }
  return { id: id(), text: "I found three ways to save more.", cards: [{ type: "tips", title: "Savings opportunities", items: [
    { title: "Review two subscriptions", detail: "StreamPlus and FitLife cost ₹4,400/month.", impact: 1800 },
    { title: "Cap dining at ₹5,000", detail: "Dining was ₹6,400 last month.", impact: 1400 },
    { title: "Automate ₹10,000 to Emergency fund", detail: "Reaches goal in about 16 months.", impact: 10000 }] }] };
}
