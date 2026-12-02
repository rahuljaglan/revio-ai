type Intent = "affordability" | "prepare_rent_payment" | "cash_snapshot" | "rewards" | "general";

export interface MessageUnderstanding {
  intent: Intent;
  amount: number | null;
}

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    intent: {
      type: "string",
      enum: ["affordability", "prepare_rent_payment", "cash_snapshot", "rewards", "general"],
    },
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

/**
 * Classifies the user's request only. It never receives financial profile data
 * and cannot authorize or execute a payment. All amounts are revalidated and
 * all financial calculations remain in deterministic server code.
 */
export async function understandMessage(message: string): Promise<MessageUnderstanding | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
        instructions: [
          "Classify the user's message for a personal finance demo.",
          "Choose affordability for questions about whether a purchase or expense is affordable.",
          "Choose prepare_rent_payment only when the user asks to prepare, schedule, or make a rent payment.",
          "Choose cash_snapshot for monthly finances, budgeting, cash flow, or upcoming bills.",
          "Choose rewards for rewards, points, or optimizing spending.",
          "Otherwise choose general.",
          "Extract one clearly stated monetary amount in INR as a plain number.",
          "Convert lakh/lac to 100000 and k to 1000. If no unambiguous amount is stated, return null.",
          "Do not infer or invent amounts. Return only the requested structured JSON.",
        ].join(" "),
        input: message,
        text: {
          format: {
            type: "json_schema",
            name: "revio_message_understanding",
            strict: true,
            schema,
          },
        },
        max_output_tokens: 120,
        store: false,
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const payload: unknown = await response.json();
    const outputText = extractOutputText(payload);
    if (!outputText) return null;
    const parsed = JSON.parse(outputText) as Partial<MessageUnderstanding>;
    const allowed: Intent[] = ["affordability", "prepare_rent_payment", "cash_snapshot", "rewards", "general"];
    if (!parsed.intent || !allowed.includes(parsed.intent as Intent)) return null;
    const amount = parsed.amount;
    return {
      intent: parsed.intent as Intent,
      amount: typeof amount === "number" && Number.isFinite(amount) && amount > 0 && amount <= 100_000_000
        ? Math.round(amount)
        : null,
    };
  } catch {
    // Keep the demo usable if the model is unavailable or the key is not configured.
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
