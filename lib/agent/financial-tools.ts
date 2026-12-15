import type { FinancialProfile } from "@/lib/types";
import { BUFFER, affordability, billsTotal, monthlySpending, safeToSpend } from "@/lib/finance/calc";

export interface CashSnapshot {
  isSynthetic: boolean;
  monthlyIncome: number;
  availableBalance: number;
  billsTotal: number;
  recentSpending: number;
  safetyBuffer: number;
  safeToSpend: number;
}

/** Trusted deterministic financial tool. It never reads external accounts or mutates data. */
export function getCashSnapshot(profile: FinancialProfile): CashSnapshot {
  return {
    isSynthetic: profile.isSynthetic,
    monthlyIncome: profile.monthlyIncome,
    availableBalance: profile.availableBalance,
    billsTotal: billsTotal(profile),
    recentSpending: monthlySpending(profile),
    safetyBuffer: BUFFER,
    safeToSpend: safeToSpend(profile),
  };
}

export interface PurchaseAffordability {
  isSynthetic: boolean;
  purchasePrice: number;
  verdict: "yes" | "caution" | "no";
  safeToSpend: number;
  remainingAfterPurchase: number;
}

/** Validates inputs before calling the deterministic affordability calculation. */
export function assessPurchaseAffordability(profile: FinancialProfile, purchasePrice: number): PurchaseAffordability {
  if (!Number.isFinite(purchasePrice) || purchasePrice <= 0 || purchasePrice > 100_000_000) {
    throw new RangeError("Purchase price must be between ₹1 and ₹10 crore.");
  }
  const result = affordability(profile, purchasePrice);
  return {
    isSynthetic: profile.isSynthetic,
    purchasePrice,
    verdict: result.verdict,
    safeToSpend: result.safeToSpend,
    remainingAfterPurchase: result.after,
  };
}
