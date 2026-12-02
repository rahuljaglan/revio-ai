// Shared contracts. Mirrors docs/API_CONTRACT.md — change only with the backend lead.
export interface Bill { id: string; name: string; amount: number; dueDate: string; autopay: boolean }
export interface Transaction { id: string; date: string; merchant: string; category: string; amount: number }
export interface Goal { id: string; name: string; target: number; saved: number }
export interface FinancialProfile {
  isSynthetic: boolean; label: string; monthlyIncome: number; availableBalance: number;
  bills: Bill[]; transactions: Transaction[]; goals: Goal[];
}
export interface Row { label: string; value: number }
export type PaymentStatus = "pending_approval" | "processing" | "completed_demo" | "rejected";
export interface PaymentAction { id: string; kind: "rent_payment"; amount: number; recipient: string; method: string; status: PaymentStatus; isDemo: true }
export type AgentCard =
  | { type: "affordability"; verdict: "yes" | "caution" | "no"; price: number; safeToSpend: number; rows: Row[] }
  | { type: "breakdown"; title: string; rows: Row[]; note?: string }
  | { type: "tips"; title: string; items: { title: string; detail: string; impact: number }[] }
  | { type: "action"; action: PaymentAction };
export interface AgentResponse { id: string; text: string; cards: AgentCard[] }
export interface ApiResult<T> { data?: T; error?: string }
