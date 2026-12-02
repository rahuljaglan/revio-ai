# REVIO — AI Financial Agent (interactive demo)

REVIO is an early product prototype for an AI financial agent. The current web demo uses synthetic financial data and simulated payment actions only. It is not connected to banks, UPI, cards, or real payment providers.

## Run locally

```bash
npm install
npm run dev
```

Open:

- Homepage: http://localhost:3000
- Interactive demo: http://localhost:3000/demo

## Current implementation

- Next.js 14, React 18, TypeScript, and Tailwind CSS.
- Same-origin demo API:
  - `GET /v1/profile`
  - `POST /v1/agent/messages`
  - `POST /v1/actions/{id}/approve`
- Optional server-side OpenAI Responses API integration for natural-language intent classification.
- Deterministic server-side affordability, cash snapshot calculations, and payment approval checks.
- Explicit review and approval for simulated rent payments.
- All demo financial data is synthetic and clearly labelled.

When `OPENAI_API_KEY` is configured, the server sends only the user's message to the OpenAI Responses API to classify intent and extract a clearly stated amount. The model does not receive the demo financial profile, calculate balances, access payment tools, or authorize transactions. Financial arithmetic and simulated action creation remain server-side deterministic code. If the key is absent or the model request fails, the existing deterministic intent router is used.

## Configuration

Optional environment variables:

- `OPENAI_API_KEY`: server-side API key; never expose it to the browser or commit it.
- `OPENAI_MODEL`: optional model override; defaults to `gpt-6.2-astra`.
- `NEXT_PUBLIC_API_BASE_URL`: use a separately hosted API.
- `NEXT_PUBLIC_USE_LOCAL_MOCKS=true`: use the original client-side mock responses instead of API routes.

Do not put provider secrets in `NEXT_PUBLIC_` variables.

## Important limitations

- Synthetic demo profile only; no real user or bank data.
- Demo payment actions use process-local memory and may be lost on server restart.
- No authentication, user isolation, database persistence, or real payment integration.
- Financial calculations use a simplified heuristic, not a complete financial forecast.
- The AI layer is limited to classifying messages and extracting stated amounts; it is not an autonomous financial agent.

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md) and [docs/BACKEND_MILESTONE_1.md](docs/BACKEND_MILESTONE_1.md) for details and production requirements.
