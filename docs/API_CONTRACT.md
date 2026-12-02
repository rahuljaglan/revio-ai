# REVIO frontend → backend API contract (PROPOSED — for ChatGPT/backend lead to confirm)

Types: `lib/types.ts`. Client: `lib/api/client.ts`. Set `NEXT_PUBLIC_API_BASE_URL` to switch from demo data to live. No provider keys in the browser; auth to be defined by backend (session cookie suggested).

## GET /v1/profile → FinancialProfile
`{ isSynthetic, label, monthlyIncome, availableBalance, bills[{id,name,amount,dueDate,autopay}], transactions[{id,date,merchant,category,amount}], goals[{id,name,target,saved}] }`

## POST /v1/agent/messages
Req: `{ "message": string, "conversationId"?: string }`
Res: `AgentResponse { id, text, cards: AgentCard[] }`. Card types: `affordability`, `breakdown`, `tips`, `action` (see types.ts). Errors: non-2xx with `{ "error": string }`.

## POST /v1/actions/{id}/approve → PaymentAction
Res status: `processing | completed_demo | rejected`. Must set `isDemo: true` until real rails exist. Server must re-validate amount/recipient; the UI must never be the authority.

## Open questions for backend
Auth model, streaming responses (SSE?), action rejection endpoint, rewards/health-score payloads (currently computed client-side in `lib/finance/calc.ts`).
