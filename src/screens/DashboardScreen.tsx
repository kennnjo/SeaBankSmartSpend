import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  ChevronRight,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import CategoryIcon, { CATEGORY_CHART_COLORS } from "../components/CategoryIcon";
import MonthSelector from "../components/MonthSelector";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategoryName, MonthKey } from "../types/smartspend";
import {
  formatDisplayDate,
  formatIDR,
  formatPercent,
  formatSignedDiffIDR,
  formatSignedPercent,
  formatTransactionAmount,
  getMonthLabel,
} from "../utils/categorizer";

export default function DashboardScreen() {
  const {
    selectedMonth,
    setSelectedMonth,
    unreadNotificationCount,
    activeAlerts,
    transactions,
    getMonthSummary,
    navigateTo,
    openAlertModal,
    goBack,
  } = useSmartSpend();

  const [selectedSlice, setSelectedSlice] = useState<CategoryName | null>(null);

  const summary = getMonthSummary(selectedMonth);
  const comparisonMonth: MonthKey = selectedMonth === "2026-11" ? "2026-10" : "2026-11";
  const comparisonSummary = getMonthSummary(comparisonMonth);

  const diffAmount = summary.totalExpenses - comparisonSummary.totalExpenses;
  const diffPercent =
    comparisonSummary.totalExpenses > 0 ? (diffAmount / comparisonSummary.totalExpenses) * 100 : 0;

  const monthAlerts = activeAlerts.filter((a) => a.month === selectedMonth);
  const topAlert = monthAlerts[0] ?? null;

  const recentExpenses = [...transactions]
    .filter((t) => t.month === selectedMonth && t.type === "expense")
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
    .slice(0, 4);

  // Build SVG donut segments
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  const donutSegments = summary.categories
    .filter((c) => c.spending > 0)
    .map((c) => {
      const fraction = summary.totalExpenses > 0 ? c.spending / summary.totalExpenses : 0;
      const strokeDasharray = `${fraction * circumference} ${circumference}`;
      const strokeDashoffset = -cumulativePercent * circumference;
      cumulativePercent += fraction;
      return {
        ...c,
        color: CATEGORY_CHART_COLORS[c.category],
        strokeDasharray,
        strokeDashoffset,
      };
    });

  const activeCategorySummary = selectedSlice
    ? (summary.categories.find((c) => c.category === selectedSlice) ?? null)
    : null;

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => goBack("home")}
              aria-label="Back to Home"
              className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] flex items-center justify-center shrink-0"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-extrabold text-[#222222] truncate">SmartSpend</h1>
              <p className="text-[11px] text-[#757575]">Expense Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <MonthSelector
              value={selectedMonth}
              onChange={(m) => {
                setSelectedMonth(m);
                setSelectedSlice(null);
              }}
              compact
            />
            <button
              type="button"
              onClick={() => navigateTo({ screen: "notifications" })}
              aria-label="Open Notification Center"
              className="relative w-9 h-9 rounded-full bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] flex items-center justify-center"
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
        {/* Active Budget Alert Strip */}
        {topAlert && (
          <button
            type="button"
            onClick={() => openAlertModal(topAlert)}
            className="w-full bg-[#FFF0EB] hover:bg-[#FFE4D9] border border-[#FFD5C4] rounded-2xl p-3.5 flex items-start justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#EE4D2D] text-white flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#222222]">{topAlert.title}</p>
                <p className="text-[11px] text-[#757575] mt-0.5 leading-snug">{topAlert.message}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[#EE4D2D] shrink-0 mt-1" />
          </button>
        )}

        {/* Financial Summary Cards */}
        <section aria-label="Financial summary" className="space-y-2.5">
          <div className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-[#757575]">
                Total Expenses ({getMonthLabel(selectedMonth)})
              </span>
              <span className="text-xs font-bold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-0.5 rounded-full tabular-nums">
                {formatPercent(summary.overallUtilization)} of budget
              </span>
            </div>
            <p className="text-2xl font-extrabold text-[#222222] tabular-nums">
              {formatIDR(summary.totalExpenses)}
            </p>

            <div className="w-full h-2 bg-[#FFF0EB] rounded-full overflow-hidden mt-3">
              <div
                className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, summary.overallUtilization))}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
              <p className="text-[11px] text-[#757575]">Total Budget</p>
              <p className="text-base font-extrabold text-[#222222] tabular-nums mt-1">
                {formatIDR(summary.totalBudget)}
              </p>
              <button
                type="button"
                onClick={() => navigateTo({ screen: "budget" })}
                className="text-[11px] font-semibold text-[#EE4D2D] mt-1.5 inline-flex items-center gap-0.5"
              >
                <span>Manage</span>
                <ChevronRight size={12} />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
              <p className="text-[11px] text-[#757575]">
                {summary.remainingBudget >= 0 ? "Remaining Budget" : "Overspent Amount"}
              </p>
              <p
                className={`text-base font-extrabold tabular-nums mt-1 ${
                  summary.remainingBudget >= 0 ? "text-[#00B14F]" : "text-[#DC2626]"
                }`}
              >
                {formatIDR(Math.abs(summary.remainingBudget))}
              </p>
              <p className="text-[11px] text-[#757575] mt-1.5">
                {summary.remainingBudget >= 0 ? "Available this month" : "Above total limit"}
              </p>
            </div>
          </div>
        </section>

        {/* Spending Distribution Donut Chart & Category Breakdown */}
        <section
          aria-label="Spending distribution"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Spending Distribution</h2>
              <p className="text-[11px] text-[#757575]">Tap a slice or category to inspect</p>
            </div>
            {selectedSlice && (
              <button
                type="button"
                onClick={() => setSelectedSlice(null)}
                className="text-[11px] font-semibold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-1 rounded-full"
              >
                Show Total
              </button>
            )}
          </div>

          <div className="flex flex-col items-center py-2">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="w-44 h-44 -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke="#F5F6F8"
                  strokeWidth="20"
                />
                {donutSegments.map((seg) => {
                  const isSelected = selectedSlice === seg.category;
                  const isDimmed = selectedSlice !== null && !isSelected;
                  return (
                    <circle
                      key={seg.category}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth={isSelected ? 24 : 20}
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                      className="cursor-pointer transition-all duration-300"
                      style={{ opacity: isDimmed ? 0.35 : 1 }}
                      onClick={() =>
                        setSelectedSlice((curr) => (curr === seg.category ? null : seg.category))
                      }
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                <span className="text-[10px] font-medium text-[#757575] truncate max-w-[105px]">
                  {activeCategorySummary ? activeCategorySummary.category : "Total Spent"}
                </span>
                <span className="text-sm font-extrabold text-[#222222] tabular-nums mt-0.5">
                  {formatIDR(
                    activeCategorySummary ? activeCategorySummary.spending : summary.totalExpenses,
                  )}
                </span>
                <span className="text-[11px] font-bold text-[#EE4D2D] mt-0.5 tabular-nums">
                  {activeCategorySummary
                    ? `${formatPercent(activeCategorySummary.shareOfTotal)} share`
                    : summary.totalExpenses > 0
                      ? "100%"
                      : "0%"}
                </span>
              </div>
            </div>
          </div>

          {/* Category Breakdown List */}
          <div className="mt-3 space-y-2">
            {[...summary.categories]
              .sort((a, b) => b.spending - a.spending)
              .map((cat) => (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => navigateTo({ screen: "budget-detail", category: cat.category })}
                  className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-colors text-left ${
                    selectedSlice === cat.category
                      ? "bg-[#FFF0EB] border-[#FFD5C4]"
                      : "bg-[#F5F6F8]/60 hover:bg-[#FFF0EB]/60 border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_CHART_COLORS[cat.category] }}
                    />
                    <CategoryIcon category={cat.category} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#222222] truncate">{cat.category}</p>
                      <p className="text-[11px] text-[#757575]">
                        {cat.transactionCount} transactions • {formatPercent(cat.shareOfTotal)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-[#222222] tabular-nums">
                      {formatIDR(cat.spending)}
                    </span>
                    <ChevronRight size={14} className="text-[#757575]" />
                  </div>
                </button>
              ))}
          </div>
        </section>

        {/* Budget Section — Category Budget Progress Bars */}
        <section
          aria-label="Category budget progress"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Category Budgets</h2>
              <p className="text-[11px] text-[#757575]">Tap any category to open Budget Detail</p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo({ screen: "budget" })}
              className="text-xs font-semibold text-[#EE4D2D] flex items-center gap-0.5"
            >
              <span>Edit All</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="space-y-3">
            {summary.categories.map((cat) => {
              const barPct = Math.min(100, Math.max(0, cat.utilization));
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() => navigateTo({ screen: "budget-detail", category: cat.category })}
                  className="w-full p-3 rounded-2xl border border-gray-100 hover:border-[#FFD5C4] bg-white hover:bg-[#FFF0EB]/35 transition-colors text-left"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CategoryIcon category={cat.category} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#222222] truncate">
                            {cat.category}
                          </span>
                          {cat.isAlert && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#FFE4D9] text-[#EE4D2D]">
                              {cat.isOverspent ? "Overspent" : "Alert"}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#757575] tabular-nums">
                          {formatIDR(cat.spending)} of {formatIDR(cat.budget)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-xs font-extrabold tabular-nums ${
                          cat.isAlert ? "text-[#EE4D2D]" : "text-[#222222]"
                        }`}
                      >
                        {formatPercent(cat.utilization)}
                      </span>
                      <p className="text-[11px] text-[#757575] tabular-nums">
                        {cat.remaining >= 0
                          ? `${formatIDR(cat.remaining)} left`
                          : `Over ${formatIDR(Math.abs(cat.remaining))}`}
                      </p>
                    </div>
                  </div>

                  <div className="w-full h-2 bg-[#FFF0EB] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Transactions */}
        <section
          aria-label="Recent outgoing transactions"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#222222]">Recent Transactions</h2>
            <button
              type="button"
              onClick={() => navigateTo({ screen: "transactions" })}
              className="text-xs font-semibold text-[#EE4D2D] flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <p className="text-xs text-[#757575] py-5 text-center">
              No outgoing expenses recorded for {getMonthLabel(selectedMonth)} yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentExpenses.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigateTo({ screen: "transaction-detail", transactionId: tx.id })}
                  className="w-full py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/60 rounded-xl px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={tx.category} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#222222] truncate">{tx.merchant}</p>
                      <p className="text-[11px] text-[#757575] truncate">
                        {formatDisplayDate(tx.date)} •{" "}
                        <span className="text-[#EE4D2D] font-medium">{tx.category}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#222222] tabular-nums shrink-0">
                    {formatTransactionAmount(tx.amount, tx.type)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Monthly Insight Preview */}
        <section
          aria-label="Monthly insight preview"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-[#FFE4D9]"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  diffAmount <= 0 ? "bg-[#E8F8EE] text-[#00B14F]" : "bg-[#FFF0EB] text-[#EE4D2D]"
                }`}
              >
                {diffAmount <= 0 ? <TrendingDown size={20} /> : <TrendingUp size={20} />}
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#222222]">Monthly Insight Preview</h2>
                <p className="text-[11px] text-[#757575]">
                  Compared with {getMonthLabel(comparisonMonth)}
                </p>
              </div>
            </div>
            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-full tabular-nums ${
                diffAmount <= 0 ? "bg-[#E8F8EE] text-[#00B14F]" : "bg-[#FFF0EB] text-[#EE4D2D]"
              }`}
            >
              {formatSignedPercent(diffPercent)}
            </span>
          </div>

          <p className="text-xs text-[#222222] leading-relaxed bg-[#F5F6F8] rounded-2xl p-3 mb-3">
            Total spending in <strong>{getMonthLabel(selectedMonth)}</strong> is{" "}
            <strong className="tabular-nums">{formatIDR(summary.totalExpenses)}</strong>, a{" "}
            <strong className="tabular-nums">{formatSignedDiffIDR(diffAmount)}</strong> (
            {formatSignedPercent(diffPercent)}) {diffAmount >= 0 ? "increase" : "decrease"} from{" "}
            {getMonthLabel(comparisonMonth)} ({formatIDR(comparisonSummary.totalExpenses)}).
          </p>

          <button
            type="button"
            onClick={() => navigateTo({ screen: "insights" })}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>View Insights</span>
            <ArrowRight size={14} />
          </button>
        </section>
      </div>
    </div>
  );
}
