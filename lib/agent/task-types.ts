export type TaskCategory = "financial" | "research" | "shopping" | "travel" | "general";
export type TaskStatus = "planned";

export interface PlannedTaskStep {
  id: string;
  title: string;
  description: string;
  requiresApproval: boolean;
  executionAvailable: boolean;
}

export interface AgentTaskPlan {
  id: string;
  category: TaskCategory;
  status: TaskStatus;
  mode: "plan_only";
  goal: string;
  summary: string;
  steps: PlannedTaskStep[];
  safeguards: string[];
  limitations: string[];
}
