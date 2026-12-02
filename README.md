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
- Server-side deterministic affordability and cash snapshot calculations.
- Explicit review and approval for simulated rent payments.
- All demo data is synthetic and clearly labelled.

The assistant currently uses deterministic intent routing. It is **not yet connected to an LLM**. The next engineering milestone is to add an AI model for natural-language understanding and explanations while keeping all financial arithmetic and action authorization in deterministic server-side code.

## Configuration

By default, the frontend calls the same-origin API routes.

Optional environment variables:

- `NEXT_PUBLIC_API_BASE_URL`: use a separately hosted API.
- `NEXT_PUBLIC_USE_LOCAL_MOCKS=true`: use the original client-side mock responses instead of API routes.

Do not put provider secrets in `NEXT_PUBLIC_` variables. Future AI provider credentials must remain server-side.

## Important limitations

- Synthetic demo profile only; no real user or bank data.
- Demo payment actions use process-local memory and may be lost on server restart.
- No authentication, user isolation, database persistence, or real payment integration.
- Financial calculations use a simplified heuristic, not a complete financial forecast.

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md) and [docs/BACKEND_MILESTONE_1.md](docs/BACKEND_MILESTONE_1.md) for details and production requirements.
