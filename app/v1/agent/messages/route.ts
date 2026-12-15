import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { demoProfile } from "@/lib/demo/data";
import { BUFFER, inr, spendingByCategory } from "@/lib/finance/calc";
import { assessPurchaseAffordability, getCashSnapshot } from "@/lib/agent/financial-tools";
import type { AgentCard, AgentResponse, PaymentAction } from "@/lib/types";
import { saveDemoAction } from "@/lib/server/demoActions";
type AgentTurn = { role: "user" | "assistant"; content: string };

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

function money(n: number) { return inr(n); }

function localIntent(message: string, history: AgentTurn[]) {
  const q = message.toLowerCase();
  const prior = history.filter((turn) => turn.role === "user").slice(-3).map((turn) => turn.content.toLowerCase()).join(" ");
  const followUp = /(what about|how about|instead|and if|then|that price|same for|try|or ₹?\s*\d)/i.test(q);
  if (/(afford|worth it|can i buy|should i buy|budget for|safe to spend)/i.test(q) || (followUp && /(afford|worth it|can i buy|should i buy|iphone|laptop|phone|car)/i.test(prior))) return "affordability";
  if (/(shop|shopping|buy|purchase|compare|recommend|find).{0,60}(laptop|phone|iphone|android|car|tv|watch|headphone|product)/i.test(q) || /(laptop|phone|iphone|android|car|tv|watch|headphone|product).{0,60}(compare|recommend|under|budget|price)/i.test(q)) return "shopping";
  if (/(pay|prepare|schedule|make).{0,35}rent|rent.{0,35}(payment|pay)/i.test(q)) return "rent";
  if (/(reward|points|redeem|earn rate|cashback|cash back)/i.test(q)) return "rewards";
  if (/(save more|saving|savings|goal|emergency fund|goa trip)/i.test(q)) return "savings";
  if (/(neighbour|neighborhood|nearby|restaurant|cafe|salon|gym|merchant|local place)/i.test(q)) return "neighborhood";
  if (/(research|find out|look up|investigate|summari[sz]e|analyse|analyze)/i.test(q)) return "research";
  if (/(marketplace|shop|product|redeem.*(product|voucher))/i.test(q)) return "marketplace";
  if (/(travel|hotel|flight|trip|holiday)/i.test(q)) return "travel";
  if (/(invest|sip|mutual fund|stock|etf|loan|credit|insurance)/i.test(q)) return "financial_services";
  if (/(budget|cash flow|cashflow|monthly|this month|manage.*financ|bill|expense|spending|income|balance)/i.test(q)) return "cash";
  if (/\b(hi|hello|hey|yo|good morning|good evening)\b/i.test(q)) return "greeting";
  if (/(what can you do|help|how does revio work|about revio)/i.test(q)) return "help";
  return "general";
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Send a valid JSON request." }, { status: 400 }); }

  const payload = body as { message?: unknown; history?: unknown } | null;
  const message = payload?.message;
  if (typeof message !== "string" || !message.trim()) return NextResponse.json({ error: "message must be a non-empty string." }, { status: 400 });
  if (message.length > 2000) return NextResponse.json({ error: "Message is too long (maximum 2,000 characters)." }, { status: 400 });

  const history: AgentTurn[] = Array.isArray(payload?.history)
    ? payload.history.slice(-10).flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const turn = item as { role?: unknown; content?: unknown };
        if ((turn.role !== "user" && turn.role !== "assistant") || typeof turn.content !== "string") return [];
        return [{ role: turn.role, content: turn.content.slice(0, 2000) }];
      }) : [];

  // Pre-funding zero-cost mode: no paid model provider is called, regardless of environment variables.
  const amount = parseAmount(message);
  const effectiveIntent = localIntent(message, history);

  const snapshot = getCashSnapshot(demoProfile);
  const bills = snapshot.billsTotal;
  const safe = snapshot.safeToSpend;
  const spend = snapshot.recentSpending;
  const ecosystem = "REVIO brings household payments, rewards, neighbourhood discovery, marketplace, wallet, travel planning and financial wellbeing into one connected experience.";
  let result: AgentResponse;

  if (effectiveIntent === "affordability") {
    if (!amount) {
      result = response("Absolutely. Tell me the purchase price (for example, ₹45,000), and I’ll compare it with the demo profile’s available balance, upcoming bills and safety buffer.");
    } else {
      const calc = assessPurchaseAffordability(demoProfile, amount);
      const verdictText = calc.verdict === "yes" ? "This fits within the demo’s estimated discretionary amount." : calc.verdict === "caution" ? "This is technically within the estimated amount, but it would use a large share of the available buffer." : "I’d hold off for now: this purchase exceeds the estimated amount left after listed bills and the safety buffer.";
      const cards: AgentCard[] = [{ type: "affordability", verdict: calc.verdict, price: amount, safeToSpend: calc.safeToSpend, rows: [
        { label: "Available balance", value: demoProfile.availableBalance },
        { label: "Upcoming listed bills", value: -bills },
        { label: "Safety buffer", value: -BUFFER },
        { label: "Purchase price", value: -amount },
        { label: "Remaining after purchase", value: calc.remainingAfterPurchase },
      ] }];
      result = response(`For the synthetic Aarav demo profile, ${verdictText}\n\nThe calculation starts with ${money(demoProfile.availableBalance)} currently available, reserves ${money(bills)} for listed bills and keeps ${money(BUFFER)} untouched. That leaves ${money(safe)} as the estimated discretionary amount. Monthly income (${money(demoProfile.monthlyIncome)}) is not treated as cash already available. This is a simplified demo estimate, not a complete financial recommendation.`, cards);
    }
  } else if (effectiveIntent === "rent") {
    const rent = demoProfile.bills.find((bill) => /rent/i.test(bill.name));
    const paymentAmount = amount ?? rent?.amount ?? 0;
    if (!paymentAmount) result = response("What rent amount should I prepare?");
    else {
      const action: PaymentAction = { id: randomUUID(), kind: "rent_payment", amount: paymentAmount, recipient: "Demo Landlord (synthetic)", method: "Demo bank transfer", status: "pending_approval", isDemo: true };
      saveDemoAction(action);
      result = response(`I’ve prepared a simulated rent payment for ${money(paymentAmount)} to the demo landlord. Review the details before approving. No money moves in this prototype; there is no connected bank or UPI rail.`, [{ type: "action", action }]);
    }
  } else if (effectiveIntent === "cash") {
    const discretionary = Math.max(0, safe);
    const cards: AgentCard[] = [{ type: "breakdown", title: "Monthly cash snapshot · synthetic demo", rows: [
      { label: "Monthly income", value: demoProfile.monthlyIncome }, { label: "Available balance", value: demoProfile.availableBalance },
      { label: "Upcoming listed bills", value: -bills }, { label: "Recorded recent spending", value: -spend }, { label: "Safety buffer", value: -BUFFER },
    ], note: `Estimated safe-to-spend from current balance: ${money(safe)}. Recent spending is shown separately and is not deducted twice.` }];
    result = response(`Here’s the quick read on the synthetic profile. Income is ${money(demoProfile.monthlyIncome)} per month and the current available balance is ${money(demoProfile.availableBalance)}. Listed bills total ${money(bills)}; after reserving those and a ${money(BUFFER)} safety buffer, estimated discretionary cash is ${money(discretionary)}. Recorded recent transactions total ${money(spend)}.\n\nA sensible next step is to protect the bill and emergency-buffer amounts first, then allocate what remains across goals and flexible spending. The snapshot is illustrative, not a bank-connected forecast.`, cards);
  } else if (effectiveIntent === "rewards") {
    const rows = spendingByCategory(demoProfile);
    result = response("I’d optimise rewards around spending you already plan to do—not by increasing spend to chase points. Start by checking which household bills and merchant categories are eligible, comparing fees against the value of points, and paying any credit-card balance in full. The category chart below is synthetic demo activity; no live reward rates or partner offers are connected.", [
      { type: "breakdown", title: "Recorded spend by category · demo", rows },
      { type: "tips", title: "Reward optimisation checklist", items: [
        { title: "Prioritise planned spending", detail: "Route eligible existing spend through a qualifying partner only when the fee is lower than the reward value.", impact: 0 },
        { title: "Compare net value", detail: "Subtract convenience fees, taxes and redemption restrictions before valuing points.", impact: 0 },
        { title: "Avoid interest", detail: "Pay card balances on time; interest and late fees can erase reward value.", impact: 0 },
      ] },
    ]);
  } else if (effectiveIntent === "savings") {
    const goals = demoProfile.goals.map((g) => ({ ...g, remaining: Math.max(0, g.target - g.saved), progress: Math.round(g.saved / g.target * 100) }));
    result = response(`Your demo profile has ${goals.length} savings goals. The emergency fund is ${money(goals[0].saved)} of ${money(goals[0].target)} (${goals[0].progress}%), with ${money(goals[0].remaining)} remaining. The Goa trip is ${money(goals[1].saved)} of ${money(goals[1].target)} (${goals[1].progress}%), with ${money(goals[1].remaining)} remaining.\n\nI’d prioritise completing the emergency fund before accelerating discretionary travel savings. A practical next step is to choose a monthly contribution that still leaves upcoming bills and the ${money(BUFFER)} buffer protected. These goals are synthetic demo data.`);
  } else if (effectiveIntent === "neighborhood") {
    result = response("REVIO Neighborhood is designed to connect members with nearby cafés, restaurants, fitness studios, salons and experiences, with partner-funded rewards on eligible visits. In this pitch prototype, the experience is illustrative: merchant cards and offers are sample content, not live inventory or confirmed discounts. The intended flow is discover → view offer and terms → visit or transact with a partner → receive verified rewards.");
  } else if (effectiveIntent === "marketplace") {
    result = response("The REVIO Marketplace concept lets members redeem points against partner products and offers. A production flow would show the points price, cash component (if any), stock, delivery terms and partner identity before checkout. This demo catalogue is illustrative; no orders, inventory or redemptions are live.");
  } else if (effectiveIntent === "shopping") {
    result = response("I can help structure a product shortlist around your budget, must-have features and trade-offs. Live product search, verified prices, stock checks and merchant checkout are not connected in this demo, so I won’t invent listings or claim a purchase is possible. Share the product type and budget, or paste options you want compared.");
  } else if (effectiveIntent === "research") {
    result = response("I can organise a research brief, compare information you provide and separate facts from assumptions. Live web research and source retrieval are not connected inside this demo, so I won’t claim to have checked current sources. Share links or documents and I can analyse them.");
  } else if (effectiveIntent === "travel") {
    result = response("REVIO Travel is planned as a rewards-enabled discovery and booking layer for flights and hotels. I can help structure a trip budget, compare priorities and estimate how rewards could offset a trip, but this prototype has no live fares, hotel inventory or booking connection. Tell me the destination and budget to build a sample plan.");
  } else if (effectiveIntent === "financial_services") {
    result = response("REVIO’s longer-term financial-services layer is intended to make relevant services easier to understand and access—such as SIPs, ETFs, credit and insurance through appropriately authorised partners. Nothing is being invested, lent or purchased in this demo. I can explain concepts, compare trade-offs and help prepare questions, but I won’t present simulated returns as forecasts.");
  } else if (effectiveIntent === "greeting") {
    result = response("Hey! I’m REVIO’s financial and lifestyle assistant. I can analyse the synthetic demo finances, explain affordability, map savings goals, optimise reward decisions and walk through the wider REVIO ecosystem. What should we tackle first?");
  } else if (effectiveIntent === "help") {
    result = response(`I can help across the REVIO ecosystem:\n\n• Money: cash-flow snapshots, bills, affordability and savings goals.\n• Rewards: points strategy and fee-versus-benefit checks.\n• Payments: prepare a simulated rent payment for your approval.\n• Lifestyle: explain Neighborhood, Marketplace and Travel journeys.\n• Future financial services: explain investing and credit concepts without executing them.\n\n${ecosystem}\n\nThis investor demo uses synthetic data and simulated actions; it is not connected to live financial providers.`);
  } else {
    result = response(`I can work through that with you. To give a grounded answer, I’ll use only the synthetic demo profile and clearly separate estimates from live data.\n\n${ecosystem}\n\nTry asking me to assess a purchase, review this month’s cash flow, plan savings, optimise rewards or prepare a simulated rent payment. What outcome are you aiming for?`);
  }

  return NextResponse.json(result);
}
