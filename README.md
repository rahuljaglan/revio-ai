# REVIO — AI-powered financial + lifestyle ecosystem

REVIO brings everyday household payments, rewards, neighbourhood discovery, marketplace experiences, wallet visibility, travel planning and financial wellbeing into one ecosystem. The AI Agent is the intelligence layer across these modules.

The current website is an **investor demonstration prototype**. It uses synthetic profile data and simulated actions. It is not a production financial service.

## Run locally

```bash
npm install
npm run dev
```

Open:

- Homepage: http://localhost:3000
- Interactive ecosystem demo: http://localhost:3000/demo

## Current implementation

- Next.js 14, React 18, TypeScript and Tailwind CSS.
- Ecosystem demo modules: Home, Payments, Rewards, Neighborhood, Marketplace, AI Agent, Wallet, Travel, Financial Services and Profile.
- Same-origin demo API:
  - `GET /v1/profile`
  - `POST /v1/agent/messages`
  - `POST /v1/actions/{id}/approve`
- Server-side OpenAI Responses API integration for intent understanding and natural-language AI replies.
- Recent conversation turns are passed to the agent for follow-up context while the chat remains open.
- Trusted server code computes demo affordability, cash-flow and rewards facts; the model explains them but cannot change balances or execute transactions.
- Rent payment actions are simulated and require explicit user approval in the demo.

## AI configuration

Set these variables in the hosting provider's **server-side environment settings**:

- `OPENAI_API_KEY`: required for live model responses. Never expose it in browser code or commit it.
- `OPENAI_MODEL`: optional model override; defaults to `gpt-6.2-astra`.

If the key is absent or a model request fails, the API uses a deterministic fallback response so the demo remains usable. A fallback reply is not evidence that the AI model generated the response.

Other optional variables:

- `NEXT_PUBLIC_API_BASE_URL`: point the frontend at a separately hosted API.
- `NEXT_PUBLIC_USE_LOCAL_MOCKS=true`: use client-side mock responses instead of the API routes.

Never prefix provider secrets with `NEXT_PUBLIC_`.

## Demo boundaries and production work still required

- Demo profile and balances are synthetic, not connected to a real bank or user account.
- Payments, rewards accrual/redemption, merchant listings, marketplace orders, travel searches and financial-service screens are illustrative simulations.
- No UPI, bank, card, merchant, travel-booking, investment, lending, FX or remittance provider is connected.
- Demo actions use process-local memory and may be lost on server restart.
- No production authentication, user isolation, database persistence, consent ledger, audit trail, scheduled jobs or transaction provider integration.
- Financial calculations use simplified demo assumptions, not a full financial forecast or regulated advice.

Before production, implement authentication and tenant isolation, persistent data/ledger storage, provider integrations, idempotent transaction workflows, user consent and approval records, audit logs, monitoring, rate limits, security review and applicable regulatory/compliance controls.

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md) and [docs/BACKEND_MILESTONE_1.md](docs/BACKEND_MILESTONE_1.md) for the API and backend notes.
