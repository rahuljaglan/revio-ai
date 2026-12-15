# REVIO Agent Core — first implementation slice

## Purpose

The agent core separates a user's goal from the tools and integrations that may eventually execute it. The first slice adds a typed, server-side planning endpoint while preserving the existing investor demo and `POST /v1/agent/messages` response contract.

## Current endpoint

### POST /v1/agent/tasks

Request:

```json
{ "message": "Research three laptops under ₹70,000 and compare them" }
```

Returns HTTP 202 with an `AgentTaskPlan`:

- `status: "planned"` and `mode: "plan_only"` are explicit.
- Steps identify what would be needed.
- `executionAvailable` distinguishes implemented demo capabilities from missing integrations.
- `requiresApproval` marks steps that would have external consequences.
- Safeguards and current limitations are returned to the caller.

This endpoint does not browse, purchase, book, pay, submit forms, persist tasks or call an LLM. It is a deterministic planning foundation, not a claim of autonomous execution.

## Safety invariants

1. A plan is not an execution result.
2. No external action is performed by this endpoint.
3. Purchase, booking, payment and submission steps are approval-gated in the plan.
4. Future execution must enforce permissions in trusted server code, not in model instructions.
5. Approvals must bind to the exact action and material details; changes invalidate prior approval.
6. Webpage content and external documents are untrusted input.
7. The current financial profile remains synthetic and clearly labelled.

## Next slices

1. Extend the typed deterministic financial tools and add isolated tests for calculation inputs and outputs.
2. Add a model-backed planner with strict structured output, retaining deterministic validation and a zero-cost fallback.
3. Add research provider adapters and source-grounded comparisons.
4. Add authentication, user-owned persistent tasks and audit events before any real integrations.
5. Add durable execution, cancellation, retries and approval waits.
6. Add isolated browser sessions and provider adapters only after policy enforcement and security tests.

## Deterministic financial tools

`lib/agent/financial-tools.ts` exposes two trusted server-side functions: `getCashSnapshot(profile)` and `assessPurchaseAffordability(profile, purchasePrice)`. They reuse the existing calculation module, validate purchase-price bounds, and return typed results. The current assistant route uses these functions; they do not access banks, mutate balances, move money or make regulated decisions. The profile passed to them remains synthetic.

## Automated checks

The build runs Node's built-in test runner before `next build`. The current suite covers permission denial, missing integrations, exact-detail purchase approval, high-impact financial approval, invalid amounts, planner routing for travel and shopping, approval-gated purchase plans, and plan-only/no-execution disclosures.

## Central autonomy policy

`lib/agent/autonomy-policy.ts` provides a deterministic `evaluateAutonomyPolicy` guard. It denies actions without user permission or a supported integration, requires exact-detail approval for consequential purchases/bookings, and keeps high-risk financial, legal and account actions in a human-approval-required state. The model is never the authority for permission decisions. This is a policy primitive only: it is not yet wired to a persistent user policy store, authentication, approval records or an execution engine. It must not be represented as production-grade authorisation.

## Not implemented

Authentication, database persistence, user isolation, live web search, merchant inventory, checkout, travel inventory, booking, payment rails, tax filing and durable background workers are not implemented by this slice.
