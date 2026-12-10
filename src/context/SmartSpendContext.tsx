import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AVAILABLE_MONTHS,
  DEMO_SAMPLE_ACCOUNT_BALANCE,
  INITIAL_ACCOUNT_BALANCE,
  SAMPLE_DEMO_BUDGETS,
  ZERO_BUDGETS,
  buildInitialTransactions,
} from "../data/initialData";
import {
  BudgetAlertNotification,
  BudgetsByMonth,
  CategoryName,
  CategorySummary,
  MonthKey,
  NavigationEntry,
  PaymentChannel,
  ScreenId,
  Transaction,
  TransactionType,
} from "../types/smartspend";
import {
  CATEGORIES,
  categorizeByKeywords,
  formatIDR,
  formatPercent,
  getShortMonthLabel,
} from "../utils/categorizer";

const STORAGE_KEY = "seabank_smartspend_mvp_state_v3";

export interface ToastFeedback {
  id: number;
  message: string;
  tone: "success" | "info" | "warning";
}

interface PersistedState {
  accountBalance: number;
  transactions: Transaction[];
  budgets: BudgetsByMonth;
  selectedMonth: MonthKey;
  balanceVisible: boolean;
  notifications: BudgetAlertNotification[];
}

export interface NewTransactionInput {
  merchant: string;
  description: string;
  amount: number;
  type: TransactionType;
  paymentChannel: PaymentChannel;
  location: string;
  incomeLabel?: string;
  categoryOverride?: CategoryName;
}

function buildAlertCopy(
  category: CategoryName,
  utilization: number,
  remaining: number,
): { thresholdTier: "80" | "100"; title: string; message: string } {
  const roundedUtil = Math.round(utilization * 10) / 10;
  if (remaining < 0 || roundedUtil > 100) {
    return {
      thresholdTier: "100",
      title: `Your ${category} budget has been exceeded!`,
      message: `You have used ${formatPercent(utilization)} of your monthly budget. Overspent by ${formatIDR(Math.abs(remaining))}.`,
    };
  }
  if (remaining === 0 || roundedUtil === 100) {
    return {
      thresholdTier: "100",
      title: `Your ${category} budget has been reached!`,
      message: `You have used 100% of your monthly budget. Rp0 remaining.`,
    };
  }
  return {
    thresholdTier: "80",
    title: `Your ${category} budget is almost reached!`,
    message: `You have used ${formatPercent(utilization)} of your monthly budget. Only ${formatIDR(remaining)} remaining.`,
  };
}

const INITIAL_ALERT_TIMESTAMPS: Record<string, string> = {
  "2026-11-Food & Beverage": "24 Nov 2026, 08:46",
  "2026-11-Shopping": "21 Nov 2026, 20:16",
  "2026-11-Entertainment": "20 Nov 2026, 19:46",
};

function formatNowTimestamp(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `Updated today, ${hh}:${mm}`;
}

export function synchronizeAlerts(
  transactions: Transaction[],
  budgets: BudgetsByMonth,
  existing: BudgetAlertNotification[],
  isInitialSeed = false,
): BudgetAlertNotification[] {
  const byId = new Map<string, BudgetAlertNotification>();
  for (const item of existing) {
    byId.set(item.id, item);
  }

  const nextList: BudgetAlertNotification[] = [];

  // Evaluate November 2026 first so primary November alerts stay at the top
  for (const month of AVAILABLE_MONTHS) {
    for (const category of CATEGORIES) {
      const id = `alert-${month}-${category}`;
      const budget = budgets[month]?.[category] ?? 0;
      const spending = transactions
        .filter((t) => t.month === month && t.type === "expense" && t.category === category)
        .reduce((sum, t) => sum + t.amount, 0);

      const remaining = budget - spending;
      const utilization = budget > 0 ? (spending / budget) * 100 : 0;
      const prev = byId.get(id);

      if (budget > 0 && utilization >= 80) {
        const { thresholdTier, title, message } = buildAlertCopy(category, utilization, remaining);

        if (!prev) {
          const seedKey = `${month}-${category}`;
          nextList.push({
            id,
            month,
            category,
            spending,
            budget,
            utilization,
            remaining,
            thresholdTier,
            title,
            message,
            timestamp: isInitialSeed
              ? (INITIAL_ALERT_TIMESTAMPS[seedKey] ?? `${getShortMonthLabel(month)}`)
              : formatNowTimestamp(),
            isRead: isInitialSeed && month === "2026-10",
            isDismissed: false,
            isResolved: false,
          });
        } else {
          const escalatedTier = prev.thresholdTier === "80" && thresholdTier === "100";
          const reenteredThreshold = prev.isResolved;

          if (reenteredThreshold || escalatedTier) {
            nextList.push({
              ...prev,
              spending,
              budget,
              utilization,
              remaining,
              thresholdTier,
              title,
              message,
              timestamp: formatNowTimestamp(),
              isRead: false,
              isDismissed: false,
              isResolved: false,
            });
          } else {
            nextList.push({
              ...prev,
              spending,
              budget,
              utilization,
              remaining,
              thresholdTier,
              title,
              message,
            });
          }
        }
      } else if (prev) {
        // Dropped below 80%: resolve active alert while preserving notification history
        nextList.push({
          ...prev,
          spending,
          budget,
          utilization,
          remaining,
          isResolved: true,
        });
      }
    }
  }

  // Sort active November alerts with highest utilization first so Food & Beverage (85%) leads
  return nextList.sort((a, b) => {
    if (a.isResolved !== b.isResolved) return a.isResolved ? 1 : -1;
    if (a.isDismissed !== b.isDismissed) return a.isDismissed ? 1 : -1;
    if (a.month !== b.month) return a.month === "2026-11" ? -1 : 1;
    return b.utilization - a.utilization;
  });
}

function createDefaultPersistedState(): PersistedState {
  const transactions: Transaction[] = [];
  const budgets: BudgetsByMonth = {
    "2026-11": { ...ZERO_BUDGETS["2026-11"] },
    "2026-10": { ...ZERO_BUDGETS["2026-10"] },
  };
  return {
    accountBalance: INITIAL_ACCOUNT_BALANCE,
    transactions,
    budgets,
    selectedMonth: "2026-11",
    balanceVisible: true,
    notifications: [],
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPersistedState();
    const parsed = JSON.parse(raw) as PersistedState;
    if (
      !parsed ||
      !Array.isArray(parsed.transactions) ||
      !parsed.budgets ||
      !parsed.budgets["2026-11"]
    ) {
      return createDefaultPersistedState();
    }
    const syncedNotifications = synchronizeAlerts(
      parsed.transactions,
      parsed.budgets,
      Array.isArray(parsed.notifications) ? parsed.notifications : [],
      false,
    );
    return {
      accountBalance:
        typeof parsed.accountBalance === "number" ? parsed.accountBalance : INITIAL_ACCOUNT_BALANCE,
      transactions: parsed.transactions,
      budgets: parsed.budgets,
      selectedMonth: parsed.selectedMonth === "2026-10" ? "2026-10" : "2026-11",
      balanceVisible: typeof parsed.balanceVisible === "boolean" ? parsed.balanceVisible : true,
      notifications: syncedNotifications,
    };
  } catch {
    return createDefaultPersistedState();
  }
}

interface SmartSpendContextValue {
  transactions: Transaction[];
  budgets: BudgetsByMonth;
  selectedMonth: MonthKey;
  setSelectedMonth: (month: MonthKey) => void;
  balanceVisible: boolean;
  toggleBalanceVisible: () => void;
  accountBalance: number;
  notifications: BudgetAlertNotification[];
  activeAlerts: BudgetAlertNotification[];
  unreadNotificationCount: number;
  activeAlertModal: BudgetAlertNotification | null;
  openAlertModal: (alert: BudgetAlertNotification) => void;
  closeAlertModal: () => void;
  currentNav: NavigationEntry;
  canGoBack: boolean;
  navigateTo: (
    entry: NavigationEntry,
    options?: { resetStack?: boolean; replace?: boolean },
  ) => void;
  goBack: (fallbackScreen?: ScreenId) => void;
  historyCategoryFilter: CategoryName | "All";
  setHistoryCategoryFilter: (cat: CategoryName | "All") => void;
  historySearchQuery: string;
  setHistorySearchQuery: (q: string) => void;
  addTransaction: (input: NewTransactionInput) => Transaction;
  updateTransactionCategory: (transactionId: string, newCategory: CategoryName) => void;
  updateCategoryBudget: (month: MonthKey, category: CategoryName, amount: number) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  getMonthSummary: (month: MonthKey) => {
    totalExpenses: number;
    totalBudget: number;
    remainingBudget: number;
    overallUtilization: number;
    categories: CategorySummary[];
  };
  toast: ToastFeedback | null;
  showToast: (message: string, tone?: "success" | "info" | "warning") => void;
  dismissToast: () => void;
  resetDemoData: () => void;
  loadSampleDemoData: () => void;
}

const SmartSpendContext = createContext<SmartSpendContextValue | undefined>(undefined);

export function SmartSpendProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadInitialState());
  const [navStack, setNavStack] = useState<NavigationEntry[]>([{ screen: "home" }]);
  const [activeAlertModalId, setActiveAlertModalId] = useState<string | null>(null);
  const [historyCategoryFilter, setHistoryCategoryFilter] = useState<CategoryName | "All">("All");
  const [historySearchQuery, setHistorySearchQuery] = useState<string>("");
  const [toast, setToast] = useState<ToastFeedback | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota issues
    }
  }, [persisted]);

  const showToast = useCallback(
    (message: string, tone: "success" | "info" | "warning" = "success") => {
      const id = Date.now();
      setToast({ id, message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const setSelectedMonth = useCallback((month: MonthKey) => {
    setPersisted((prev) => ({ ...prev, selectedMonth: month }));
  }, []);

  const toggleBalanceVisible = useCallback(() => {
    setPersisted((prev) => ({ ...prev, balanceVisible: !prev.balanceVisible }));
  }, []);

  const navigateTo = useCallback(
    (entry: NavigationEntry, options?: { resetStack?: boolean; replace?: boolean }) => {
      setNavStack((prev) => {
        if (options?.resetStack) {
          return [entry];
        }
        if (options?.replace && prev.length > 0) {
          return [...prev.slice(0, -1), entry];
        }
        return [...prev, entry];
      });
      document.getElementById("smartspend-scroll-main")?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  const goBack = useCallback((fallbackScreen: ScreenId = "home") => {
    setNavStack((prev) => {
      if (prev.length > 1) {
        return prev.slice(0, -1);
      }
      return [{ screen: fallbackScreen }];
    });
    document.getElementById("smartspend-scroll-main")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const addTransaction = useCallback(
    (input: NewTransactionInput): Transaction => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const day = String(Math.min(28, Math.max(1, now.getDate()))).padStart(2, "0");
      const activeMonth = persisted.selectedMonth;
      const isoDate = `${activeMonth}-${day}`;
      const id = `TXN-${activeMonth.replace("-", "")}${day}-${String(Date.now()).slice(-4)}`;

      const { category: autoCat, matchedKeyword } =
        input.type === "expense"
          ? categorizeByKeywords(input.merchant, input.description)
          : { category: "Others" as const, matchedKeyword: null };

      const finalCategory = input.categoryOverride ?? autoCat;

      const created: Transaction = {
        id,
        merchant: input.merchant,
        description: input.description,
        amount: input.amount,
        date: isoDate,
        time: `${hh}:${mm}`,
        month: activeMonth,
        type: input.type,
        incomeLabel: input.incomeLabel,
        paymentChannel: input.paymentChannel,
        location: input.location,
        category: finalCategory,
        autoCategory: autoCat,
        matchedKeyword,
        isManuallyCategorized:
          input.type === "expense" &&
          Boolean(input.categoryOverride && input.categoryOverride !== autoCat),
      };

      setPersisted((prev) => {
        const nextBalance =
          input.type === "income"
            ? prev.accountBalance + input.amount
            : Math.max(0, prev.accountBalance - input.amount);
        const updatedTransactions = [created, ...prev.transactions];
        const updatedNotifications = synchronizeAlerts(
          updatedTransactions,
          prev.budgets,
          prev.notifications,
          false,
        );
        return {
          ...prev,
          accountBalance: nextBalance,
          transactions: updatedTransactions,
          notifications: updatedNotifications,
        };
      });

      return created;
    },
    [persisted.selectedMonth],
  );

  const updateTransactionCategory = useCallback(
    (transactionId: string, newCategory: CategoryName) => {
      setPersisted((prev) => {
        const updatedTransactions = prev.transactions.map((tx) => {
          if (tx.id !== transactionId) return tx;
          return {
            ...tx,
            category: newCategory,
            isManuallyCategorized: newCategory !== tx.autoCategory,
          };
        });
        const updatedNotifications = synchronizeAlerts(
          updatedTransactions,
          prev.budgets,
          prev.notifications,
          false,
        );
        return {
          ...prev,
          transactions: updatedTransactions,
          notifications: updatedNotifications,
        };
      });
      showToast(`Category updated to ${newCategory}. Totals and budgets recalculated.`, "success");
    },
    [showToast],
  );

  const updateCategoryBudget = useCallback(
    (month: MonthKey, category: CategoryName, amount: number) => {
      setPersisted((prev) => {
        const updatedBudgets: BudgetsByMonth = {
          ...prev.budgets,
          [month]: {
            ...prev.budgets[month],
            [category]: amount,
          },
        };
        const updatedNotifications = synchronizeAlerts(
          prev.transactions,
          updatedBudgets,
          prev.notifications,
          false,
        );
        return {
          ...prev,
          budgets: updatedBudgets,
          notifications: updatedNotifications,
        };
      });
      showToast(
        `${category} budget saved at ${formatIDR(amount)} for ${getShortMonthLabel(month)}.`,
        "success",
      );
    },
    [showToast],
  );

  const markNotificationRead = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    showToast("All budget notifications marked as read.", "info");
  }, [showToast]);

  const dismissNotification = useCallback(
    (id: string) => {
      setPersisted((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, isDismissed: true, isRead: true } : n,
        ),
      }));
      setActiveAlertModalId((curr) => (curr === id ? null : curr));
      showToast("Budget alert dismissed to notification history.", "info");
    },
    [showToast],
  );

  const openAlertModal = useCallback((alert: BudgetAlertNotification) => {
    setActiveAlertModalId(alert.id);
    setPersisted((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === alert.id ? { ...n, isRead: true } : n,
      ),
    }));
  }, []);

  const closeAlertModal = useCallback(() => {
    setActiveAlertModalId(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createDefaultPersistedState();
    setPersisted(fresh);
    setHistoryCategoryFilter("All");
    setHistorySearchQuery("");
    setActiveAlertModalId(null);
    showToast("All balances, budgets, and transactions have been reset to Rp0.", "info");
  }, [showToast]);

  const loadSampleDemoData = useCallback(() => {
    const sampleTx = buildInitialTransactions();
    const sampleBudgets: BudgetsByMonth = {
      "2026-11": { ...SAMPLE_DEMO_BUDGETS["2026-11"] },
      "2026-10": { ...SAMPLE_DEMO_BUDGETS["2026-10"] },
    };
    const sampleNotifications = synchronizeAlerts(sampleTx, sampleBudgets, [], true);
    setPersisted({
      accountBalance: DEMO_SAMPLE_ACCOUNT_BALANCE,
      transactions: sampleTx,
      budgets: sampleBudgets,
      selectedMonth: "2026-11",
      balanceVisible: true,
      notifications: sampleNotifications,
    });
    setHistoryCategoryFilter("All");
    setHistorySearchQuery("");
    setActiveAlertModalId(null);
    showToast("Sample UTS simulation data loaded.", "success");
  }, [showToast]);

  const getMonthSummary = useCallback(
    (month: MonthKey) => {
      const monthBudgets = persisted.budgets[month];
      const monthExpenses = persisted.transactions.filter(
        (t) => t.month === month && t.type === "expense",
      );
      const totalExpenses = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
      const totalBudget = CATEGORIES.reduce((sum, cat) => sum + (monthBudgets[cat] ?? 0), 0);
      const remainingBudget = totalBudget - totalExpenses;
      const overallUtilization = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

      const categories: CategorySummary[] = CATEGORIES.map((category) => {
        const catTxs = monthExpenses.filter((t) => t.category === category);
        const spending = catTxs.reduce((sum, t) => sum + t.amount, 0);
        const budget = monthBudgets[category] ?? 0;
        const remaining = budget - spending;
        const utilization = budget > 0 ? (spending / budget) * 100 : 0;
        const shareOfTotal = totalExpenses > 0 ? (spending / totalExpenses) * 100 : 0;
        return {
          category,
          spending,
          budget,
          remaining,
          utilization,
          shareOfTotal,
          isAlert: budget > 0 && utilization >= 80,
          isOverspent: budget > 0 && spending > budget,
          transactionCount: catTxs.length,
        };
      });

      return {
        totalExpenses,
        totalBudget,
        remainingBudget,
        overallUtilization,
        categories,
      };
    },
    [persisted.budgets, persisted.transactions],
  );

  const activeAlerts = useMemo(
    () => persisted.notifications.filter((n) => !n.isDismissed && !n.isResolved),
    [persisted.notifications],
  );

  const unreadNotificationCount = useMemo(
    () => activeAlerts.filter((n) => !n.isRead).length,
    [activeAlerts],
  );

  const activeAlertModal = useMemo(
    () => persisted.notifications.find((n) => n.id === activeAlertModalId) ?? null,
    [persisted.notifications, activeAlertModalId],
  );

  const currentNav = navStack[navStack.length - 1] ?? { screen: "home" };

  const value: SmartSpendContextValue = {
    transactions: persisted.transactions,
    budgets: persisted.budgets,
    selectedMonth: persisted.selectedMonth,
    setSelectedMonth,
    balanceVisible: persisted.balanceVisible,
    toggleBalanceVisible,
    accountBalance: persisted.accountBalance,
    notifications: persisted.notifications,
    activeAlerts,
    unreadNotificationCount,
    activeAlertModal,
    openAlertModal,
    closeAlertModal,
    currentNav,
    canGoBack: navStack.length > 1,
    navigateTo,
    goBack,
    historyCategoryFilter,
    setHistoryCategoryFilter,
    historySearchQuery,
    setHistorySearchQuery,
    addTransaction,
    updateTransactionCategory,
    updateCategoryBudget,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    getMonthSummary,
    toast,
    showToast,
    dismissToast,
    resetDemoData,
    loadSampleDemoData,
  };

  return <SmartSpendContext.Provider value={value}>{children}</SmartSpendContext.Provider>;
}

export function useSmartSpend(): SmartSpendContextValue {
  const ctx = useContext(SmartSpendContext);
  if (!ctx) {
    throw new Error("useSmartSpend must be used inside SmartSpendProvider");
  }
  return ctx;
}
