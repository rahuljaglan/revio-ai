type Intent = "affordability" | "prepare_rent_payment" | "cash_snapshot" | "rewards" | "general";

export interface MessageUnderstanding {
  intent: Intent;
  amount: number | null;
}

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    intent: { type: "string", enum: ["affordability", "prepare_rent_payment", "cash_snapshot", "rewards", "general"] },
    amount: { type: ["number", "null"] },
  },
  required: ["intent", "amount"],
};

function extractOutputText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as { output_text?: unknown; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
  if (typeof data.output_text === "string") return data.output_text;
  for (const item of data.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") return content.text;
    }
  }
  return null;
}

async function callModel(body: Record<string, unknown>, timeoutMs = 18000): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-6.2-astra", store: false, ...body }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return extractOutputText(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** Classifies intent only; all financial calculations and action permissions stay server-side. */
export async function understandMessage(message: string): Promise<MessageUnderstanding | null> {
  const output = await callModel({
    instructions: [
      "Classify this request for the REVIO financial and lifestyle ecosystem demo.",
      "Use affordability for purchase affordability; prepare_rent_payment only for an explicit rent payment request.",
      "Use cash_snapshot for budgeting, cash flow or bills; rewards for points or rewards; otherwise general.",
      "Extract one explicit INR amount as a number. Convert lakh/lac to 100000 and k to 1000. Never infer an amount.",
      "Return only the required JSON.",
    ].join(" "),
    input: message,
    text: { format: { type: "json_schema", name: "revio_message_understanding", strict: true, schema } },
    max_output_tokens: 120,
  }, 12000);
  if (!output) return null;
  try {
    const parsed = JSON.parse(output) as Partial<MessageUnderstanding>;
    const allowed: Intent[] = ["affordability", "prepare_rent_payment", "cash_snapshot", "rewards", "general"];
    if (!parsed.intent || !allowed.includes(parsed.intent as Intent)) return null;
    const amount = parsed.amount;
    return {
      intent: parsed.intent as Intent,
      amount: typeof amount === "number" && Number.isFinite(amount) && amount > 0 && amount <= 100_000_000
        ? Math.round(amount) : null,
    };
  } catch { return null; }
}

export interface AgentTurn { role: "user" | "assistant"; content: string }

/**
 * Generates the conversational answer. Facts and cards are computed by trusted server code;
 * the model may explain them but cannot change them or execute actions.
 */
export async function generateAgentReply(args: {
  message: string;
  history: AgentTurn[];
  facts: unknown;
  fallback: string;
}): Promise<string> {
  const history = args.history.slice(-10).map((turn) => ({
    role: turn.role,
    content: turn.content.slice(0, 2000),
  }));
  const output = await callModel({
    instructions: [
      "You are REVIO, a thoughtful AI assistant for an integrated financial and lifestyle ecosystem.",
      "Have a natural, useful conversation. Reason through the user's actual question; do not repeat canned copy.",
      "Use only the supplied profile and server-computed facts. The profile is synthetic demo data, so clearly say so when discussing its figures.",
      "Explain calculations in plain language, show concise steps when useful, and ask one focused follow-up only when necessary.",
      "You can discuss payments, household bills, rewards, neighbourhood discovery, marketplace, travel planning, budgeting and financial wellbeing.",
      "Do not claim live merchants, offers, bookings, banking, investments or integrations exist unless supplied in the facts.",
      "Never claim to have moved money, booked travel, redeemed points or executed an investment. Actions require explicit user approval and backend execution.",
      "Do not invent balances, fees, reward rates, merchant availability, returns or personal details.",
      "Be concise but not robotic. Answer the question first, then give practical next steps.",
    ].join(" "),
    input: [
      { role: "developer", content: `REVIO demo profile and verified server facts (JSON): ${JSON.stringify(args.facts)}` },
      ...history,
      { role: "user", content: args.message },
    ],
    max_output_tokens: 500,
  });
  return output?.trim() || args.fallback;
}
