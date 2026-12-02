import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { demoProfile } from "@/lib/demo/data";
import {
  BUFFER,
  affordability,
  billsTotal,
  inr,
  monthlySpending,
  safeToSpend,
  spendingByCategory,
} from "@/lib/finance/calc";
import type { AgentCard, AgentResponse, PaymentAction } from "@/lib/types";
import { saveDemoAction } from "@/lib/server/demoActions";
import { understandMessage } from "@/lib/server/ai";

export const dynamic = "force-dynamic";

function parseAmount(message: string): number | null {
  const normalized = message.toLowerCase();
  const patterns = [
    /(?:₹|rs\.?\s*|inr\s*)\s*(\d[\d,]*(?:\.\d+)?)\s*(lakh|lakhs|lac|l|k)?/i,
    /(?:for|costs?|priced?\s+at|price\s+of|worth)\s+(?:₹|rs\.?\s*|inr\s*)?(\d[\d,]*(?:\.\d+)?)\s*(lakh|lakhs|lac|l|k)?/i,
    /(\d+(?:\.\d+)?)\s*(lakh|lakhs|lac|k)\b/i,
    /(?:afford|buy|purchase|spend)\D{0,20}(\d[\d,]*(?:\.\d+)?)(?!\w)/i,
  ];
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (!match) continue;
    const value = Number(match[1].replace(/,/g, ""));
    if (!Number.isFinite(value) || value <= 0) continue;
    const unit = (match[2] ?? "").trim().toLowerCase();
    const multiplier = unit === "k" ? 1000 : ["lakh", "lakhs", "lac", "l"].includes(unit) ? 100000 : 1;
    const amount = Math.round(value * multiplier);
    if (amount > 0 && amount <= 100000000) return amount;
  }
  return null;
}

function response(text: string, cards: AgentCard[] = []): AgentResponse {
  return { id: randomUUID(), text, cards };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 });
  }

  const message = (body as { message?: unknown } | null)?.message;
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "message must be a non-empty string." }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json({ error: "Message is too long (maximum 2,000 characters)." }, { status: 400 });
  }

  const q = message.toLowerCase();
  const understanding = await understandMessage(message);
  const intent = understanding?.intent;
  const amount = understanding?.amount ?? parseAmount(message);

  if (intent === "affordability" || (!intent && /(afford|buy|purchase|spend|iphone|laptop)/i.test(q))) {
    if (!amount) {
      return NextResponse.json(response(
        "I can check that. What is the purchase price? For this demo, all financial figures are synthetic.",
      ));
    }
    const result = affordability(demoProfile, amount);
    const cards: AgentCard[] = [{
      type: "affordability",
      verdict: result.verdict,
      price: amount,
      safeToSpend: result.safeToSpend,
      rows: [
        { label: "Available balance", value: demoProfile.availableBalance },
        { label: "Upcoming listed bills", value: -billsTotal(demoProfile) },
        { label: "Safety buffer", value: -BUFFER },
        { label: "Purchase price", value: -amount },
        { label: "Remaining after purchase", value: result.after },
      ],
    }];
    const text = result.verdict === "yes"
      ? `Based on this synthetic demo profile, ${inr(amount)} appears affordable while retaining the demo safety buffer.`
      : result.verdict === "caution"
        ? `You could cover ${inr(amount)} from the demo's estimated safe-to-spend amount, but it would use a significant share of that room. Consider delaying or reducing the purchase.`
        : `I would not recommend this purchase based on the demo figures: it exceeds the estimated safe-to-spend amount by ${inr(Math.abs(result.after))}.`;
    return NextResponse.json(response(text, cards));
  }

  if (intent === "prepare_rent_payment" || (!intent && /(pay|prepare|schedule|make).{0,30}rent|rent.{0,30}(payment|pay)/i.test(q))) {
    const rentBill = demoProfile.bills.find((bill) => /rent/i.test(bill.name));
    const paymentAmount = amount ?? rentBill?.amount ?? 0;
    if (!paymentAmount) {
      return NextResponse.json(response("I couldn't determine the rent amount. Please tell me how much to prepare."));
    }
    const action: PaymentAction = {
      id: randomUUID(),
      kind: "rent_payment",
      amount: paymentAmount,
      recipient: "Demo Landlord (synthetic)",
      method: "Demo bank transfer",
      status: "pending_approval",
      isDemo: true,
    };
    saveDemoAction(action);
    return NextResponse.json(response(
      "I've prepared a simulated rent payment. Review the details and explicitly approve it if you want to complete this demo. No real money will move.",
      [{ type: "action", action }],
    ));
  }

  if (intent === "cash_snapshot" || (!intent && /(december|monthly plan|manage my finances|this month|cash flow)/i.test(q))) {
    return NextResponse.json(response("Here is a cash-flow snapshot based on the synthetic demo profile.", [{
      type: "breakdown",
      title: "Monthly cash snapshot (DEMO)",
      rows: [
        { label: "Monthly income", value: demoProfile.monthlyIncome },
        { label: "Available balance", value: demoProfile.availableBalance },
        { label: "Listed upcoming bills", value: -billsTotal(demoProfile) },
        { label: "Recorded recent spending", value: -monthlySpending(demoProfile) },
        { label: "Safety buffer", value: -BUFFER },
      ],
      note: `Estimated safe to spend after listed bills and buffer: ${inr(safeToSpend(demoProfile))}. This is a simple demo estimate, not a full forecast.`,
    }]));
  }

  if (intent === "rewards" || (!intent && /reward/i.test(q))) {
    return NextResponse.json(response("Here is the recorded spending breakdown. Reward eligibility is not connected to live cards or merchants in this demo.", [
      { type: "breakdown", title: "Recorded spend by category (DEMO)", rows: spendingByCategory(demoProfile) },
      { type: "tips", title: "Reward considerations", items: [
        { title: "Compare eligible payment offers", detail: "Check the actual fees and terms before choosing a payment method.", impact: 0 },
        { title: "Pay card balances on time", detail: "Interest and late fees can outweigh rewards.", impact: 0 },
      ] },
    ]));
  }

  return NextResponse.json(response(
    "I can help check whether a purchase is affordable, prepare a simulated rent payment, summarize your monthly cash position, or review spending categories. This demo uses synthetic data only.",
  ));
}
