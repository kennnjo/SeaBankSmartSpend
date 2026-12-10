import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronRight,
  Eye,
  EyeOff,
  PieChart,
  PlusCircle,
  QrCode,
  ReceiptText,
  RotateCcw,
  Settings,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import { useSmartSpend } from "../context/SmartSpendContext";
import {
  formatDisplayDate,
  formatIDR,
  formatPercent,
  formatTransactionAmount,
  getMonthLabel,
} from "../utils/categorizer";

function getGreeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const updateCurrentHour = () => setCurrentHour(new Date().getHours());
    const intervalId = window.setInterval(updateCurrentHour, 60_000);

    window.addEventListener("focus", updateCurrentHour);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", updateCurrentHour);
    };
  }, []);

  const {
    selectedMonth,
    balanceVisible,
    toggleBalanceVisible,
    accountBalance,
    unreadNotificationCount,
    activeAlerts,
    transactions,
    getMonthSummary,
    navigateTo,
    setHistoryCategoryFilter,
    resetDemoData,
  } = useSmartSpend();

  const summary = getMonthSummary(selectedMonth);
  const monthAlerts = activeAlerts.filter((a) => a.month === selectedMonth);
  const recentTransactions = [...transactions]
    .filter((t) => t.month === selectedMonth)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
    .slice(0, 5);

  const progressPct = Math.min(100, Math.max(0, summary.overallUtilization));

  return (
    <div className="pb-6">
      {/* Top Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateTo({ screen: "profile-settings" })}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E64A19] to-[#FF7043] flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
              SB
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold tracking-tight text-[#EE4D2D]">
                  SeaBank
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FFF0EB] text-[#EE4D2D]">
                  MVP
                </span>
              </div>
              <p className="text-xs text-[#222222] font-medium group-hover:text-[#EE4D2D] transition-colors">
                {getGreeting(currentHour)}, Daffa
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              title="Reset all numbers to Rp0"
              aria-label="Reset all numbers to Rp0"
              className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#757575] hover:text-[#EE4D2D] flex items-center justify-center transition-colors"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ screen: "profile-settings" })}
              title="Profile & Settings"
              aria-label="Open Profile & Settings"
              className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#757575] hover:text-[#EE4D2D] flex items-center justify-center transition-colors"
            >
              <Settings size={16} />
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ screen: "notifications" })}
              aria-label="Open Notification Center"
              className="relative w-9 h-9 rounded-full bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] flex items-center justify-center transition-colors"
            >
              <Bell size={18} />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EE4D2D] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Balance Card with Mandatory #E64A19 -> #FF7043 Orange Gradient */}
        <section
          aria-label="Account balance"
          className="relative overflow-hidden rounded-3xl p-5 text-white shadow-md"
          style={{
            background: "linear-gradient(135deg, #E64A19 0%, #FF7043 100%)",
          }}
        >
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute right-8 -bottom-10 w-28 h-28 rounded-full bg-white/10 pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-white/90">SeaBank Savings</span>
                <span className="text-[11px] text-white/75">• 9012 4821 0934</span>
              </div>
              <button
                type="button"
                onClick={toggleBalanceVisible}
                aria-label={balanceVisible ? "Hide account balance" : "Show account balance"}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              >
                {balanceVisible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </div>

            <p className="text-2xl font-extrabold tracking-tight tabular-nums mt-1 mb-3">
              {balanceVisible ? formatIDR(accountBalance) : "Rp ••••••••"}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-white/20 text-[11px]">
              <div className="flex items-center gap-1.5 text-white/95 font-medium">
                <ShieldCheck size={14} />
                <span>Simulated Academic Account</span>
              </div>
              <button
                type="button"
                onClick={() => navigateTo({ screen: "topup", topUpTab: "deposit" })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#EE4D2D] font-bold hover:bg-[#FFF0EB] transition-colors"
              >
                <PlusCircle size={12} />
                <span>Add Balance</span>
              </button>
            </div>
          </div>
        </section>

        {/* Quick Actions — Dedicated Transfer, Top Up & QRIS Screens */}
        <section
          aria-label="Banking quick actions"
          className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  id: "transfer",
                  label: "Transfer",
                  sub: "Send to people",
                  icon: ArrowUpRight,
                  onClick: () => navigateTo({ screen: "transfer" }),
                },
                {
                  id: "topup",
                  label: "Top Up",
                  sub: "Token & E-Wallet",
                  icon: Wallet,
                  onClick: () => navigateTo({ screen: "topup", topUpTab: "services" }),
                },
                {
                  id: "qris",
                  label: "QRIS",
                  sub: "Pay merchant",
                  icon: QrCode,
                  onClick: () => navigateTo({ screen: "qris" }),
                },
              ] as const
            ).map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={action.onClick}
                  className="flex flex-col items-center justify-center py-2 px-2 rounded-xl hover:bg-[#FFF0EB] transition-colors group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#FFE4D9] group-hover:bg-[#EE4D2D] text-[#EE4D2D] group-hover:text-white flex items-center justify-center mb-1.5 transition-colors">
                    <Icon size={20} />
                  </div>
                  <span className="text-xs font-bold text-[#222222]">{action.label}</span>
                  <span className="text-[10px] text-[#757575] mt-0.5">{action.sub}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SmartSpend Feature Card */}
        <section
          aria-label="SeaBank SmartSpend summary"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#FFE4D9]"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center shrink-0">
                <PieChart size={20} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold text-[#222222]">SeaBank SmartSpend</h2>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-[#FFF0EB] text-[#EE4D2D]">
                    Active
                  </span>
                </div>
                <p className="text-xs text-[#757575]">{getMonthLabel(selectedMonth)} Overview</p>
              </div>
            </div>

            <span className="text-xs font-extrabold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-1 rounded-full tabular-nums">
              {formatPercent(summary.overallUtilization)} used
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-[#F5F6F8] rounded-2xl p-3 mb-3">
            <div>
              <p className="text-[11px] text-[#757575]">Monthly Spending</p>
              <p className="text-base font-extrabold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(summary.totalExpenses)}
              </p>
            </div>
            <div className="border-l border-gray-200 pl-3">
              <p className="text-[11px] text-[#757575]">Monthly Budget</p>
              <p className="text-base font-bold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(summary.totalBudget)}
              </p>
            </div>
          </div>

          {/* Utilization Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-[#757575]">Budget Utilization</span>
              <span className="font-semibold text-[#222222] tabular-nums">
                {summary.remainingBudget >= 0
                  ? `${formatIDR(summary.remainingBudget)} remaining`
                  : `Overspent by ${formatIDR(Math.abs(summary.remainingBudget))}`}
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#FFF0EB] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {monthAlerts.length > 0 && (
            <button
              type="button"
              onClick={() => navigateTo({ screen: "notifications" })}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-left mb-3 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle size={14} className="text-[#EE4D2D] shrink-0" />
                <span className="text-xs font-medium text-[#222222] truncate">
                  {monthAlerts[0].title}
                </span>
              </div>
              <ChevronRight size={14} className="text-[#EE4D2D] shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={() => navigateTo({ screen: "dashboard" })}
            className="w-full py-3 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <span>Open SmartSpend</span>
            <ArrowRight size={15} />
          </button>
        </section>

        {/* Spending Categories Quick Access */}
        <section
          aria-label="Spending categories"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Spending Categories</h2>
              <p className="text-[11px] text-[#757575]">Tap a category to view its transactions</p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo({ screen: "budget" })}
              className="text-xs font-semibold text-[#EE4D2D] hover:text-[#FF5722] flex items-center gap-0.5"
            >
              <span>Budgets</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {summary.categories.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => {
                  setHistoryCategoryFilter(cat.category);
                  navigateTo({ screen: "transactions" });
                }}
                className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#F5F6F8]/80 hover:bg-[#FFF0EB] border border-transparent hover:border-[#FFD5C4] text-left transition-colors"
              >
                <CategoryIcon category={cat.category} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#222222] truncate">{cat.category}</p>
                  <p className="text-[11px] font-semibold text-[#EE4D2D] tabular-nums">
                    {formatIDR(cat.spending)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section
          aria-label="Recent activity"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Recent Activity</h2>
              <p className="text-[11px] text-[#757575]">{getMonthLabel(selectedMonth)}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setHistoryCategoryFilter("All");
                navigateTo({ screen: "transactions" });
              }}
              className="text-xs font-semibold text-[#EE4D2D] hover:text-[#FF5722] flex items-center gap-0.5"
            >
              <span>See All</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-6 text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center mx-auto mb-2">
                <ReceiptText size={20} />
              </div>
              <p className="text-xs font-bold text-[#222222]">No transactions yet</p>
              <p className="text-[11px] text-[#757575] mt-0.5">
                Add SeaBank balance, then try Transfer, Top Up, or QRIS above.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentTransactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigateTo({ screen: "transaction-detail", transactionId: tx.id })}
                  className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/60 rounded-xl px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon
                      category={tx.category}
                      type={tx.type}
                      isSavingsInterest={tx.incomeLabel === "Savings Interest"}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#222222] truncate">{tx.merchant}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] text-[#757575]">
                          {formatDisplayDate(tx.date)}
                        </span>
                        <span className="text-[#757575]">•</span>
                        <span
                          className={`text-[11px] font-medium truncate ${
                            tx.type === "income"
                              ? tx.incomeLabel === "Savings Interest"
                                ? "text-[#2E7D32]"
                                : "text-[#00B14F]"
                              : "text-[#EE4D2D]"
                          }`}
                        >
                          {tx.type === "income" ? tx.incomeLabel : tx.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-bold tabular-nums ${
                        tx.type === "income" ? "text-[#00B14F]" : "text-[#222222]"
                      }`}
                    >
                      {formatTransactionAmount(tx.amount, tx.type)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
