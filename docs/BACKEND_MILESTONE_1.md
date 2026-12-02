# REVIO Backend — Milestone 1

This milestone defines a safe demo backend for the existing Next.js frontend. All profile and financial data are synthetic. No real payment is initiated.

## Frontend-compatible endpoints

- GET /v1/profile — return the synthetic demo financial profile.
- POST /v1/agent/messages — accept { message } and return an AgentResponse.
- POST /v1/actions/{id}/approve — approve a pending demo payment action. The current frontend sends an empty POST body.

## Safety and correctness

- Clearly label synthetic data and simulated payment outcomes as DEMO.
- Never connect to UPI, bank, card, or other live payment rails in this milestone.
- Require explicit user approval after showing a payment review.
- Validate action IDs and amounts server-side.
- Use deterministic server-side calculations for financial arithmetic. An AI model may interpret intent and explain verified results, but must not invent balances or calculations.
- Keep future AI provider keys server-side; never expose them through NEXT_PUBLIC variables.

## Financial calculations

The existing frontend safeToSpend helper subtracts listed bills and a ₹10,000 buffer from availableBalance. This is a demo heuristic, not a complete cash-flow forecast, and must be described as such.

## Acceptance checks

1. The profile endpoint returns the existing synthetic profile shape.
2. The agent endpoint parses the amount requested by the user instead of assuming ₹50,000.
3. Affordability answers show the figures used and explain the result.
4. Rent actions follow prepare, review, approve, and simulated completion.
5. No endpoint claims that real money moved.
6. Invalid input returns an appropriate 4xx response.
7. No secret or provider key is sent to the browser.

Production authentication, real payment integrations, bank aggregation, lending, investments, and production financial advice are out of scope.
