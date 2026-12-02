// Central API client. With NEXT_PUBLIC_API_BASE_URL unset it uses synthetic demo data.
import type { AgentResponse, ApiResult, FinancialProfile, PaymentAction } from "@/lib/types";
import { demoProfile } from "@/lib/demo/data";
import { mockAgent } from "@/lib/demo/mockAgent";
const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function call<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const r = await fetch(`${BASE}${path}`, { ...init, headers: { "Content-Type": "application/json" } });
    if (!r.ok) return { error: `Request failed (${r.status}). Try again.` };
    return { data: (await r.json()) as T };
  } catch { return { error: "Can't reach the REVIO service. Check your connection and retry." }; }
}
export const api = {
  async getProfile(): Promise<ApiResult<FinancialProfile>> {
    if (!BASE) { await wait(400); return { data: demoProfile }; }
    return call("/v1/profile");
  },
  async sendMessage(message: string, profile: FinancialProfile): Promise<ApiResult<AgentResponse>> {
    if (!BASE) { await wait(1100); return { data: mockAgent(message, profile) }; }
    return call("/v1/agent/messages", { method: "POST", body: JSON.stringify({ message }) });
  },
  async approveAction(a: PaymentAction): Promise<ApiResult<PaymentAction>> {
    if (!BASE) { await wait(1800); return { data: { ...a, status: "completed_demo" } }; }
    return call(`/v1/actions/${a.id}/approve`, { method: "POST" });
  },
};
