# REVIO pre-funding zero-cost policy

This branch is developed under a strict zero-personal-spend constraint.

## Allowed
- Existing public GitHub repository and its free collaboration features.
- Local development, built-in Node.js/TypeScript tooling and free open-source packages already in the repository.
- Existing Vercel free-tier deployment allowance, provided no upgrade or paid add-on is activated.
- Synthetic/demo data and deterministic calculations.
- Public information manually supplied by the user or gathered during development without adding a paid service.

## Not allowed without explicit founder approval
- Paid LLM/API calls, including legacy OpenAI environment keys.
- Paid databases, authentication vendors, browser automation, queues, storage, analytics or monitoring.
- Vercel plan upgrades, paid add-ons, usage-based services or third-party marketplace integrations.
- Paid domains, marketing, contractors, travel or incorporation costs.
- Real payments, purchases, bookings, account connections or external submissions.

## Technical guardrails
- The pre-funding /v1/agent/messages route uses local deterministic intent parsing and does not call an external model provider.
- /v1/agent/tasks produces a non-persistent plan only. It does not browse or execute external actions.
- Financial data remains synthetic and clearly labelled.
- Simulated rent actions never move money.
- No secret value should be copied into source code, logs, issues or pull requests.
- Do not add a dependency that requires a paid account to build or run the current demo.
- Before proposing any paid service, state why it is needed, whether a free alternative exists, and the expected cost. Wait for explicit approval.

## Revisit after funding
Paid model routing, managed persistence, secure browser sessions and partner integrations may be evaluated only after a budget, security design, provider terms and user-consent model are approved.