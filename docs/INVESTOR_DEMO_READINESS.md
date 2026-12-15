# Investor demo readiness

## Demo entry points

- Public product site: `/`
- Interactive product demo: `/demo`
- Founder walkthrough and meeting script: `/demo/guide`

## Recommended five-minute flow

1. Home: explain the household-spending wedge and show the synthetic member snapshot.
2. Payments: mark one sample bill paid; explain that it is a client-side simulation.
3. Rewards, Neighborhood, Marketplace: show the intended engagement and partner-commerce loop.
4. AI Agent: ask for purchase affordability and a simulated rent-payment preparation; show the task plan and approval boundary.
5. Profile: explain consent and autonomy as product principles and show the session-only preview.

## What is implemented

- Next.js web product and interactive module navigation.
- Synthetic financial profile and deterministic cash-flow / affordability calculations.
- Deterministic assistant intent routing and typed financial tools.
- Typed task-plan API with explicit `plan_only` status.
- Central autonomy-policy primitive and automated tests.
- Client-side simulated bill, rewards and demo payment interactions.
- Investor-facing product narrative and founder walkthrough.

## What is not implemented

- No production authentication, user-owned data isolation or persistent task store.
- No live LLM provider, browser agent, web research connector or autonomous execution.
- No bank, UPI, payment gateway, merchant checkout, rewards partner, travel inventory or booking integrations.
- No real money movement, investment, lending, tax filing or external submission.
- Merchant listings, offers, products, balances, transactions and member profile are synthetic.

## Demo safety and reliability

- Simulated rent approval is completed in browser state only. It cannot trigger a payment rail and does not rely on ephemeral serverless memory.
- Bill payment, voucher redemption, marketplace redemption, saved merchants and autopilot preview are session-only UI states.
- The task-planning endpoint is not an execution endpoint.
- The zero-cost pre-funding policy remains in force; do not add paid providers or activate usage-based services.
- Investor claims about traction, partnerships, conversion, retention, unit economics or revenue must be backed by verified evidence outside this prototype.

## Release gate

A Vercel preview build must pass automated tests, TypeScript checks, lint and static generation. Review the preview manually on desktop and mobile, including the walkthrough route and the full simulated rent approval flow. Keep this branch separate from production until the founder explicitly approves a release.
