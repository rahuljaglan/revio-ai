// Central API client. The same-origin demo API is used by default.
// Set NEXT_PUBLIC_USE_LOCAL_MOCKS=true to use the original client-side mocks,
// or NEXT_PUBLIC_API_BASE_URL to point at a separately hosted API.
import type { AgentResponse, ApiResult, FinancialProfile, PaymentAction } from "@/lib/types";
import type { AgentTaskPlan } from "@/lib/agent/task-types";
import { demoProfile } from "@/lib/demo/data";
import { mockAgent } from "@/lib/demo/mockAgent";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const USE_LOCAL_MOCKS = process.env.NEXT_PUBLIC_USE_LOCAL_MOCKS === "true";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const r = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    if (!r.ok) {
      let message = `Request failed (${r.status}). Try again.`;
      try {
        const body = await r.json();
        if (typeof body.error === "string") message = body.error;
      } catch { /* Keep the generic HTTP error. */ }
      return { error: message };
    }
    return { data: (await r.json()) as T };
  } catch {
    return { error: "Can't reach the REVIO service. Check your connection and retry." };
  }
}

export const api = {
  async getProfile(): Promise<ApiResult<FinancialProfile>> {
    if (USE_LOCAL_MOCKS) { await wait(400); return { data: demoProfile }; }
    return call("/v1/profile");
  },
  async sendMessage(message: string, profile: FinancialProfile, history: { role: "user" | "assistant"; content: string }[] = []): Promise<ApiResult<AgentResponse>> {
    if (USE_LOCAL_MOCKS) { await wait(1100); return { data: mockAgent(message, profile) }; }
    return call("/v1/agent/messages", { method: "POST", body: JSON.stringify({ message, history }) });
  },
  async planTask(message: string): Promise<ApiResult<AgentTaskPlan>> {
    return call("/v1/agent/tasks", { method: "POST", body: JSON.stringify({ message }) });
  },
  async approveAction(a: PaymentAction): Promise<ApiResult<PaymentAction>> {
    if (USE_LOCAL_MOCKS) { await wait(1800); return { data: { ...a, status: "completed_demo" } }; }
    return call(`/v1/actions/${encodeURIComponent(a.id)}/approve`, { method: "POST" });
  },
};
