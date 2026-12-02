# REVIO — AI-powered financial + lifestyle ecosystem

REVIO brings everyday household payments, rewards, neighbourhood discovery, marketplace experiences, wallet visibility, travel planning and financial wellbeing into one ecosystem. The assistant is the intelligence layer connecting these experiences.

The current website is an **investor demonstration prototype**. It uses synthetic profile data and simulated actions. It is not a production financial service.

## Run locally

```bash
npm install
npm run dev
```

Open the homepage at http://localhost:3000 and the interactive ecosystem demo at http://localhost:3000/demo.

## Investor demo capabilities

- Interactive modules: Home, Payments, Rewards, Neighborhood, Marketplace, AI Agent, Wallet, Travel, Financial Services and Profile.
- Conversational assistant with intent recognition, INR amount parsing (including lakh and k notation), recent-turn follow-up context and grounded answers across the ecosystem.
- Server-side financial calculations for affordability, bills, cash-flow snapshots, category spending and savings goals.
- Explainable purchase decisions showing balance, upcoming bills, protected safety buffer, purchase amount and post-purchase remainder.
- Simulated rent-payment preparation with explicit approval; no money is transferred.
- Rewards guidance based on net value, eligibility, fees and responsible repayment.
- Honest demo boundaries: synthetic profile data and sample marketplace/neighbourhood/travel experiences are labelled as illustrative.

## Zero-cost assistant mode (default)

The investor demo uses a deterministic, server-side conversational engine by default. It makes no paid model/API calls and works without an API key or provider credits. It is designed to demonstrate the product workflow, contextual intent handling, financial reasoning and explainable calculations reliably during a pitch.

This is not represented as a live generative LLM. The architecture keeps optional model-based natural-language enhancement behind an explicit opt-in:

- `REVIO_USE_PAID_AI=true`: opt in to model-based intent understanding and response wording.
- `OPENAI_API_KEY`: server-side provider credential, required only when paid AI is explicitly enabled.
- `OPENAI_MODEL`: optional model override.

Keep `REVIO_USE_PAID_AI` unset or false for the zero-cost pitch demo. Never expose provider secrets in browser code or commit them. A configured API key alone does not activate paid calls.

## API

- `GET /v1/profile`
- `POST /v1/agent/messages`
- `POST /v1/actions/{id}/approve`

## Demo boundaries and production work still required

- Demo profile and balances are synthetic, not connected to a real bank or user account.
- Payments, rewards accrual/redemption, merchant listings, marketplace orders, travel searches and financial-service screens are illustrative simulations.
- No UPI, bank, card, merchant, travel-booking, investment, lending, FX or remittance provider is connected.
- Demo actions use process-local memory and may be lost on server restart.
- No production authentication, user isolation, database persistence, consent ledger, audit trail, scheduled jobs or transaction provider integration.
- Financial calculations use simplified demo assumptions, not a full financial forecast or regulated advice.

Before production, implement authentication and tenant isolation, persistent data/ledger storage, provider integrations, idempotent transaction workflows, user consent and approval records, audit logs, monitoring, rate limits, security review and applicable regulatory/compliance controls.

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md) and [docs/BACKEND_MILESTONE_1.md](docs/BACKEND_MILESTONE_1.md).
