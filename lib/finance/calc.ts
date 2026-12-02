import type { FinancialProfile, Row } from "@/lib/types";
export const BUFFER = 10000;
export const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
export const billsTotal = (p: FinancialProfile) => sum(p.bills.map((b) => b.amount));
export const monthlySpending = (p: FinancialProfile) => sum(p.transactions.map((t) => t.amount));
export const safeToSpend = (p: FinancialProfile) => p.availableBalance - billsTotal(p) - BUFFER;
export const savingsRate = (p: FinancialProfile) => Math.max(0, (p.monthlyIncome - monthlySpending(p) - billsTotal(p)) / p.monthlyIncome);
export function spendingByCategory(p: FinancialProfile): Row[] {
  const m = new Map<string, number>();
  p.transactions.forEach((t) => m.set(t.category, (m.get(t.category) ?? 0) + t.amount));
  return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}
export function affordability(p: FinancialProfile, price: number) {
  const s = safeToSpend(p);
  const verdict = price <= s * 0.6 ? "yes" : price <= s ? "caution" : "no";
  return { verdict, safeToSpend: s, after: s - price } as const;
}
export function healthScore(p: FinancialProfile) {
  const rate = savingsRate(p), cover = p.availableBalance / Math.max(1, monthlySpending(p) + billsTotal(p));
  return Math.round(Math.min(100, rate * 150 + Math.min(cover, 3) * 15 + 20));
}
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
