export type PolicyDecision = "ALLOW" | "REQUIRE_APPROVAL" | "DENY";
export type ActionRisk = "low" | "medium" | "high";
export type ActionKind =
  | "read_only"
  | "research"
  | "shopping"
  | "purchase"
  | "travel_booking"
  | "payment"
  | "money_transfer"
  | "investment"
  | "legal_submission"
  | "tax_filing"
  | "account_change";

export interface AutonomyPolicyInput {
  action: ActionKind;
  risk: ActionRisk;
  integrationAvailable: boolean;
  userPermissionGranted: boolean;
  explicitApproval: boolean;
  exactDetailsConfirmed: boolean;
  amount?: number;
}

export interface AutonomyPolicyResult {
  decision: PolicyDecision;
  reason: string;
}

/**
 * Central deterministic guard. A model may propose an action, but cannot
 * override this policy. This module does not execute or approve an action.
 */
export function evaluateAutonomyPolicy(input: AutonomyPolicyInput): AutonomyPolicyResult {
  const consequential = new Set<ActionKind>([
    "purchase", "travel_booking", "payment", "money_transfer",
    "investment", "legal_submission", "tax_filing", "account_change",
  ]);
  const highRisk = new Set<ActionKind>([
    "payment", "money_transfer", "investment", "legal_submission",
    "tax_filing", "account_change",
  ]);

  if (input.amount !== undefined && (!Number.isFinite(input.amount) || input.amount < 0)) {
    return { decision: "DENY", reason: "Invalid monetary amount." };
  }
  if (!input.userPermissionGranted) {
    return { decision: "DENY", reason: "The user has not granted permission for this action." };
  }
  if (!input.integrationAvailable) {
    return { decision: "DENY", reason: "No supported integration is connected for this action." };
  }
  if (input.risk === "high" || highRisk.has(input.action)) {
    return { decision: "REQUIRE_APPROVAL", reason: "High-impact financial, legal or account actions require a separate supported workflow and explicit human approval." };
  }
  if (consequential.has(input.action)) {
    if (!input.explicitApproval || !input.exactDetailsConfirmed) {
      return { decision: "REQUIRE_APPROVAL", reason: "Confirm the exact action and all material details before proceeding." };
    }
  }
  if (input.risk === "medium" && !input.explicitApproval) {
    return { decision: "REQUIRE_APPROVAL", reason: "This medium-risk action requires explicit user approval." };
  }
  return { decision: "ALLOW", reason: "The action is permitted by the supplied policy inputs." };
}
