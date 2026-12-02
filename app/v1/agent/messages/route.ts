import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { demoProfile } from "@/lib/demo/data";
import { BUFFER, affordability, billsTotal, inr, monthlySpending, safeToSpend, spendingByCategory } from "@/lib/finance/calc";
import type { AgentCard, AgentResponse, PaymentAction } from "@/lib/types";
import { saveDemoAction } from "@/lib/server/demoActions";
import { generateAgentReply, understandMessage, type AgentTurn } from "@/lib/server/ai";

export const dynamic = "force-dynamic";

function parseAmount(message: string): number | null {
  const patterns = [
    /(?:₹|rs\.?\s*|inr\s*)\s*(\d[\d,]*(?:\.\d+)?)\s*(lakh|lakhs|lac|l|k)?/i,
    /(\d+(?:\.\d+)?)\s*(lakh|lakhs|lac|k)\b/i,
  ];
  for (const pattern of patterns) {
    const match = message.toLowerCase().match(pattern);
    if (!match) continue;
    const value = Number(match[1].replace(/,/g, ""));
    const unit = (match[2] ?? "").toLowerCase();
    const multiplier = unit === "k" ? 1000 : ["lakh", "lakhs", "lac", "l"].includes(unit) ? 100000 : 1;
    const amount = Math.round(value * multiplier);
    if (Number.isFinite(amount) && amount > 0 && amount <= 100000000) return amount;
  }
  return null;
}

function response(text: string, cards: AgentCard[] = []): AgentResponse {
  return { id: randomUUID(), text, cards };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 }); }

  const payload = body as { message?: unknown; history?: unknown } | null;
  const message = payload?.message;
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "message must be a non-empty string." }, { status: 400 });
  }
  if (message.length > 2000) return NextResponse.json({ error: "Message is too long (maximum 2,000 characters)." }, { status: 400 });

  const history: AgentTurn[] = Array.isArray(payload?.history)
    ? payload.history.slice(-10).flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const turn = item as { role?: unknown; content?: unknown };
        if ((turn.role !== "user" && turn.role !== "assistant") || typeof turn.content !== "string") return [];
        return [{ role: turn.role, content: turn.content.slice(0, 2000) }];
      })
    : [];

  const understanding = await understandMessage(message);
  const intent = understanding?.intent;
  const amount = understanding?.amount ?? parseAmount(message);
  const q = message.toLowerCase();
  let result: AgentResponse;
  const facts: Record<string, unknown> = {
    profile: {
      label: demoProfile.label,
      monthlyIncome: demoProfile.monthlyIncome,
      availableBalance: demoProfile.availableBalance,
      bills: demoProfile.bills,
      transactions: demoProfile.transactions,
      goals: demoProfile.goals,
    },
    ecosystem: ["household payments", "rewards", "neighbourhood", "marketplace", "wallet", "travel", "financial services"],
    demoLimitations: "Synthetic data only; no live bank, payment, merchant, booking or investment integrations.",
  };

  if (intent === "affordability" || (!intent && /(afford|buy|purchase|spend|iphone|laptop)/i.test(q))) {
    if (!amount) {
      result = response("I can assess that purchase. What is its price?");
    } else {
      const calculation = affordability(demoProfile, amount);
      const cards: AgentCard[] = [{
        type: "affordability", verdict: calculation.verdict, price: amount, safeToSpend: calculation.safeToSpend,
        rows: [
          { label: "Available balance", value: demoProfile.availableBalance },
          { label: "Upcoming listed bills", value: -billsTotal(demoProfile) },
          { label: "Safety buffer", value: -BUFFER },
          { label: "Purchase price", value: -amount },
          { label: "Remaining after purchase", value: calculation.after },
        ],
      }];
      result = response("Affordability calculation based on the synthetic demo profile.", cards);
      facts.affordability = { verdict: calculation.verdict, purchasePrice: amount, safeToSpend: calculation.safeToSpend, remainingAfterPurchase: calculation.after };
    }
  } else if (intent === "prepare_rent_payment" || (!intent && /(pay|prepare|schedule|make).{0,30}rent|rent.{0,30}(payment|pay)/i.test(q))) {
    const rentBill = demoProfile.bills.find((bill) => /rent/i.test(bill.name));
    const paymentAmount = amount ?? rentBill?.amount ?? 0;
    if (!paymentAmount) {
      result = response("I couldn't determine the rent amount. Tell me the amount you'd like to prepare.");
    } else {
      const action: PaymentAction = {
        id: randomUUID(), kind: "rent_payment", amount: paymentAmount,
        recipient: "Demo Landlord (synthetic)", method: "Demo bank transfer",
        status: "pending_approval", isDemo: true,
      };
      saveDemoAction(action);
      result = response("A simulated rent payment is ready for your review. Nothing has been paid.", [{ type: "action", action }]);
      facts.preparedAction = { type: "simulated rent payment", amount: paymentAmount, requiresExplicitApproval: true };
    }
  } else if (intent === "cash_snapshot" || (!intent && /(december|monthly plan|manage my finances|this month|cash flow|budget|bills)/i.test(q))) {
    const safe = safeToSpend(demoProfile);
    const cards: AgentCard[] = [{
      type: "breakdown", title: "Monthly cash snapshot (DEMO)",
      rows: [
        { label: "Monthly income", value: demoProfile.monthlyIncome },
        { label: "Available balance", value: demoProfile.availableBalance },
        { label: "Listed upcoming bills", value: -billsTotal(demoProfile) },
        { label: "Recorded recent spending", value: -monthlySpending(demoProfile) },
        { label: "Safety buffer", value: -BUFFER },
      ],
      note: `Estimated safe to spend after listed bills and buffer: ${inr(safe)}. This is a simple demo estimate, not a full forecast.`,
    }];
    result = response("Cash-flow snapshot calculated from the demo profile.", cards);
    facts.cashSnapshot = { upcomingBills: billsTotal(demoProfile), recentRecordedSpending: monthlySpending(demoProfile), safetyBuffer: BUFFER, estimatedSafeToSpend: safe };
  } else if (intent === "rewards" || (!intent && /(reward|points)/i.test(q))) {
    const rows = spendingByCategory(demoProfile);
    result = response("Here's the available spending-category data and some reward considerations.", [
      { type: "breakdown", title: "Recorded spend by category (DEMO)", rows },
      { type: "tips", title: "Reward considerations", items: [
        { title: "Compare eligible payment offers", detail: "Check actual fees and terms before choosing a payment method.", impact: 0 },
        { title: "Pay card balances on time", detail: "Interest and late fees can outweigh rewards.", impact: 0 },
      ] },
    ]);
    facts.spendingByCategory = rows;
  } else {
    result = response("I'm REVIO, your financial and lifestyle assistant. I can help with payments, budgeting, rewards, neighbourhood discovery, marketplace and travel planning. What would you like to work on?");
  }

  const reply = await generateAgentReply({ message, history, facts });
  result.text = reply ?? "I've calculated this using the synthetic demo profile, but my AI response service is temporarily unavailable. Please try again after the service is restored.";
  return NextResponse.json(result);
}
