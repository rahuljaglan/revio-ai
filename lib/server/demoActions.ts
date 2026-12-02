import type { PaymentAction } from "@/lib/types";

// Local demo-only store. This is intentionally in-memory and is NOT production
// persistence. A server restart or serverless instance change can clear it.
const actions = new Map<string, PaymentAction>();

export function saveDemoAction(action: PaymentAction) {
  actions.set(action.id, action);
}

export function getDemoAction(id: string) {
  return actions.get(id);
}

export function updateDemoAction(action: PaymentAction) {
  actions.set(action.id, action);
}
