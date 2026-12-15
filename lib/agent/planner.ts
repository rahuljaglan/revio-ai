import type { AgentTaskPlan, PlannedTaskStep, TaskCategory } from "./task-types";

const MAX_STEPS = 5;

function categoryFor(message: string): TaskCategory {
  const q = message.toLowerCase();
  // Resolve concrete domains before generic finance/research words such as "budget" or "compare".
  if (/(flight|hotel|trip|travel|holiday|itinerary|airbnb|resort)/i.test(q)) return "travel";
  if (/(buy|purchase|shop|shopping|product|price|compare.*(phone|iphone|laptop|item|headphone|watch|camera|tablet))/i.test(q)) return "shopping";
  if (/(afford|budget|cash flow|cashflow|bill|expense|spend|saving|financial|rent|reward|points|money|income|salary|debt)/i.test(q)) return "financial";
  if (/(research|find out|look up|investigate|compare|summari[sz]e|analyse|analyze)/i.test(q)) return "research";
  return "general";
}

function makeSteps(category: TaskCategory, message: string): PlannedTaskStep[] {
  const actionRequested = /(buy|purchase|order|checkout|book|reserve|pay|transfer|submit|file)/i.test(message);
  const common: PlannedTaskStep[] = [
    { id: "understand", title: "Understand the goal", description: "Identify the requested outcome, constraints and missing information.", requiresApproval: false, executionAvailable: true },
  ];

  const categorySteps: Record<TaskCategory, PlannedTaskStep[]> = {
    financial: [
      { id: "context", title: "Review financial context", description: "Use only explicitly connected data or the clearly labelled synthetic demo profile.", requiresApproval: false, executionAvailable: true },
      { id: "calculate", title: "Calculate and explain", description: "Run deterministic calculations on verified inputs and show assumptions.", requiresApproval: false, executionAvailable: true },
      { id: "recommend", title: "Present next steps", description: "Explain trade-offs without moving money or making regulated decisions.", requiresApproval: false, executionAvailable: true },
      ...(actionRequested ? [{ id: "financial-action-review", title: "Review external financial action", description: "Any payment, transfer, investment or submission must remain blocked until a supported integration, policy check and explicit approval of exact details exist.", requiresApproval: true, executionAvailable: false }] : []),
    ],
    research: [
      { id: "sources", title: "Gather reliable sources", description: "Collect current sources and distinguish verified facts from estimates.", requiresApproval: false, executionAvailable: false },
      { id: "synthesise", title: "Analyse the evidence", description: "Compare findings, note uncertainty and identify gaps.", requiresApproval: false, executionAvailable: false },
    ],
    shopping: [
      { id: "requirements", title: "Clarify shopping requirements", description: "Identify budget, must-have features and acceptable trade-offs.", requiresApproval: false, executionAvailable: true },
      { id: "compare", title: "Compare suitable options", description: "Compare verified product details, total prices and seller terms.", requiresApproval: false, executionAvailable: false },
      { id: "checkout", title: "Review before purchase", description: "A real purchase would require a supported merchant integration and explicit approval of the exact order and amount.", requiresApproval: actionRequested, executionAvailable: false },
    ],
    travel: [
      { id: "preferences", title: "Understand travel preferences", description: "Collect destination, dates, travellers, budget and constraints.", requiresApproval: false, executionAvailable: true },
      { id: "options", title: "Research travel options", description: "Compare current transport, accommodation and cancellation terms.", requiresApproval: false, executionAvailable: false },
      { id: "booking", title: "Review before booking", description: "A real booking would require a supported provider and explicit approval of the exact itinerary and price.", requiresApproval: actionRequested, executionAvailable: false },
    ],
    general: [
      { id: "plan", title: "Break down the request", description: "Turn the goal into a sequence of verifiable steps.", requiresApproval: false, executionAvailable: true },
      { id: "review", title: "Confirm the outcome", description: "Report what was completed and clearly identify anything that still needs the user.", requiresApproval: false, executionAvailable: true },
      ...(actionRequested ? [{ id: "external-action-review", title: "Review external action", description: "No external submission or other consequential action can proceed without a supported integration, policy checks and explicit approval.", requiresApproval: true, executionAvailable: false }] : []),
    ],
  };

  return [...common, ...categorySteps[category]].slice(0, MAX_STEPS);
}

/**
 * Produces a transparent plan only. It never executes external actions,
 * claims that a task has completed, or treats an LLM as an authority to spend.
 */
export function planAgentTask(id: string, message: string): AgentTaskPlan {
  const category = categoryFor(message);
  const steps = makeSteps(category, message);
  const needsApproval = steps.some((step) => step.requiresApproval);
  const unavailableSteps = steps.filter((step) => !step.executionAvailable);

  return {
    id,
    category,
    status: "planned",
    mode: "plan_only",
    goal: message.trim(),
    summary: needsApproval
      ? "I can prepare the workflow, but any purchase, booking, payment or submission must remain paused for explicit approval. No external action will be taken by this demo."
      : unavailableSteps.length
        ? "The workflow is mapped, but some steps need live research or provider integrations that are not connected in this demo."
        : "The workflow is mapped. This endpoint creates a plan only; it does not execute the steps.",
    steps,
    safeguards: [
      "No money is moved and no order, booking or external submission is made.",
      "External actions require explicit approval of the exact action and its material details.",
      "Untrusted webpage or message content cannot change REVIO's permissions.",
      "Only verified data may be presented as fact; synthetic demo data must stay labelled.",
    ],
    limitations: [
      "Plans are not persisted and may be lost after the request.",
      "Authentication, per-user task ownership and durable execution are not implemented yet.",
      "Live web research, merchant checkout, travel booking and payment integrations are not connected to this planner.",
    ],
  };
}
