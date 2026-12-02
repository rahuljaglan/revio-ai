import type { FinancialProfile } from "@/lib/types";
// SYNTHETIC. Not connected to any bank. Replace with GET /v1/profile.
export const demoProfile: FinancialProfile = {
  isSynthetic: true, label: "Demo profile: Aarav (synthetic)", monthlyIncome: 120000, availableBalance: 86000,
  bills: [
    { id: "b1", name: "Rent", amount: 25000, dueDate: "2026-12-05", autopay: false },
    { id: "b2", name: "Electricity", amount: 2400, dueDate: "2026-12-10", autopay: true },
    { id: "b3", name: "Internet", amount: 999, dueDate: "2026-12-12", autopay: true },
    { id: "b4", name: "Credit card", amount: 8200, dueDate: "2026-12-18", autopay: false },
  ],
  transactions: [
    { id: "t1", date: "2026-12-01", merchant: "Grocery Mart", category: "Groceries", amount: 6400 },
    { id: "t2", date: "2026-11-29", merchant: "Dine & Co", category: "Dining", amount: 3800 },
    { id: "t3", date: "2026-11-27", merchant: "RideNow", category: "Transport", amount: 2900 },
    { id: "t4", date: "2026-11-25", merchant: "StreamPlus", category: "Subscriptions", amount: 1900 },
    { id: "t5", date: "2026-11-22", merchant: "Fresh Basket", category: "Groceries", amount: 5200 },
    { id: "t6", date: "2026-11-20", merchant: "Weekend Cafe", category: "Dining", amount: 2600 },
    { id: "t7", date: "2026-11-18", merchant: "Style Hub", category: "Shopping", amount: 7800 },
    { id: "t8", date: "2026-11-15", merchant: "FitLife Gym", category: "Subscriptions", amount: 2500 },
  ],
  goals: [
    { id: "g1", name: "Emergency fund", target: 300000, saved: 140000 },
    { id: "g2", name: "Goa trip", target: 60000, saved: 18000 },
  ],
};
