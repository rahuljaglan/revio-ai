# REVIO frontend → demo backend API contract

The Next.js application serves the demo API on the same origin. The frontend uses these routes by default. Set `NEXT_PUBLIC_API_BASE_URL` only when pointing to a separately hosted API, or set `NEXT_PUBLIC_USE_LOCAL_MOCKS=true` to use the original client-side mock responses.

Types: `lib/types.ts`. Client: `lib/api/client.ts`.

## GET /v1/profile → FinancialProfile

Returns the synthetic demo profile:
`{ isSynthetic, label, monthlyIncome, availableBalance, bills[], transactions[], goals[] }`.

Response is marked as synthetic and sent with `Cache-Control: no-store`.

## POST /v1/agent/messages

Request: `{ "message": string }`

Response: `AgentResponse { id, text, cards: AgentCard[] }`. Supported demo intents include:
- Affordability / purchase checks, using a stated amount and deterministic server-side calculations.
- Preparing a simulated rent payment.
- Monthly cash snapshot.
- Recorded spending and reward considerations.

Errors use a non-2xx response with `{ "error": string }`. Empty messages and messages over 2,000 characters are rejected.

When `OPENAI_API_KEY` is configured, the server optionally calls the OpenAI Responses API to classify the message and extract an explicitly stated INR amount using Structured Outputs. Only the message text is sent to the model; the synthetic financial profile is not. If the key is absent or the request fails, deterministic keyword routing remains available. The model cannot calculate account balances, call payment tools, create an approved payment, or authorize an action.

## POST /v1/actions/{id}/approve → PaymentAction

Approves a pending demo action and returns it with status `completed_demo` and `isDemo: true`. The endpoint does not call UPI, banks, cards, Razorpay, or any other payment rail. Repeated approvals return HTTP 409.

## Important demo limitations

- The profile is shared synthetic sample data, not a real user's financial profile.
- Demo actions are stored in a process-local in-memory map. They can be lost on restart and are not reliable across serverless instances. This is acceptable only for local/investor demo use.
- There is no authentication or user isolation yet.
- There is no persistent transaction ledger or production audit trail.
- Financial calculations are deterministic but use a simplified heuristic: available balance minus listed bills minus a ₹10,000 buffer. This is not a complete cash-flow forecast.
- Never use this implementation to initiate or represent a real payment.

## Before production

Add authentication and per-user authorization, persistent PostgreSQL storage, durable idempotent payment-action records, audit events, rate limiting, schema validation, observability, and a payment-provider adapter with explicit user consent and reconciliation. Keep provider credentials server-side. Add independent tests for all financial calculations and action state transitions.
