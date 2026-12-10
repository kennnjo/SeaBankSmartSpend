export type CategoryName =
  | "Food & Beverage"
  | "Transportation"
  | "Shopping"
  | "Entertainment"
  | "Others";

export type MonthKey = "2026-10" | "2026-11";

export type ScreenId =
  | "home"
  | "dashboard"
  | "transactions"
  | "transaction-detail"
  | "budget"
  | "budget-form"
  | "budget-detail"
  | "notifications"
  | "insights"
  | "profile-settings"
  | "transfer"
  | "topup"
  | "qris";

export type TransactionType = "expense" | "income";

export type PaymentChannel = "transfer" | "topup" | "qris" | "bank";

export interface RawTransactionSeed {
  id: string;
  merchant: string;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  month: MonthKey;
  type: TransactionType;
  incomeLabel?: string;
  paymentChannel?: PaymentChannel;
  location?: string;
}

export interface Transaction extends RawTransactionSeed {
  category: CategoryName;
  autoCategory: CategoryName;
  matchedKeyword: string | null;
  isManuallyCategorized: boolean;
}

export type MonthlyCategoryBudgets = Record<CategoryName, number>;

export type BudgetsByMonth = Record<MonthKey, MonthlyCategoryBudgets>;

export interface BudgetAlertNotification {
  id: string;
  month: MonthKey;
  category: CategoryName;
  spending: number;
  budget: number;
  utilization: number;
  remaining: number;
  thresholdTier: "80" | "100";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  isDismissed: boolean;
  isResolved: boolean;
}

export interface CategorySummary {
  category: CategoryName;
  spending: number;
  budget: number;
  remaining: number;
  utilization: number;
  shareOfTotal: number;
  isAlert: boolean;
  isOverspent: boolean;
  transactionCount: number;
}

export interface NavigationEntry {
  screen: ScreenId;
  transactionId?: string;
  category?: CategoryName;
  budgetFormMode?: "add" | "edit";
  topUpTab?: "services" | "deposit";
}
