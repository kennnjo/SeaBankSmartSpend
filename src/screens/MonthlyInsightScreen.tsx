import { useState } from "react";
import { Award, ChevronDown, ChevronUp, Info, TrendingDown, TrendingUp } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import MonthSelector from "../components/MonthSelector";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategoryName, MonthKey } from "../types/smartspend";
import {
  CATEGORIES,
  formatDisplayDate,
  formatIDR,
  formatPercent,
  formatSignedDiffIDR,
  formatSignedPercent,
  formatTransactionAmount,
  getMonthLabel,
  getShortMonthLabel,
} from "../utils/categorizer";

export default function MonthlyInsightScreen() {
  const { selectedMonth, setSelectedMonth, transactions, getMonthSummary, navigateTo } =
    useSmartSpend();

  const [expandedCategory, setExpandedCategory] = useState<CategoryName | null>("Food & Beverage");

  const comparisonMonth: MonthKey = selectedMonth === "2026-11" ? "2026-10" : "2026-11";

  const currentSummary = getMonthSummary(selectedMonth);
  const compareSummary = getMonthSummary(comparisonMonth);

  const octSummary = getMonthSummary("2026-10");
  const novSummary = getMonthSummary("2026-11");

  const spendingDiff = currentSummary.totalExpenses - compareSummary.totalExpenses;
  const percentageChange =
    compareSummary.totalExpenses > 0 ? (spendingDiff / compareSummary.totalExpenses) * 100 : 0;

  const isDecrease = spendingDiff < 0;

  // Highest spending category in selected month
  const highestCategory = [...currentSummary.categories].sort((a, b) => b.spending - a.spending)[0];

  // Category comparison list
  const categoryComparisons = CATEGORIES.map((cat) => {
    const curr = currentSummary.categories.find((c) => c.category === cat)?.spending ?? 0;
    const prev = compareSummary.categories.find((c) => c.category === cat)?.spending ?? 0;
    const diff = curr - prev;
    const pct = prev > 0 ? (diff / prev) * 100 : curr > 0 ? 100 : 0;
    return {
      category: cat,
      currentSpending: curr,
      previousSpending: prev,
      diff,
      pct,
    };
  }).sort((a, b) => b.currentSpending - a.currentSpending);

  const maxMonthBar = Math.max(octSummary.totalExpenses, novSummary.totalExpenses, 1);
  const maxCatBar = Math.max(
    ...categoryComparisons.flatMap((c) => [c.currentSpending, c.previousSpending]),
    1,
  );

  const largestIncreaseCat = [...categoryComparisons].sort((a, b) => b.diff - a.diff)[0];

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-extrabold text-[#222222]">Monthly Insight</h1>
          <p className="text-[11px] text-[#757575]">Historical spending evaluation</p>
        </div>
        <MonthSelector value={selectedMonth} onChange={setSelectedMonth} compact />
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Historical Scope Note */}
        <div className="bg-white rounded-2xl p-3 border border-gray-100 flex items-center gap-2.5 text-[11px] text-[#757575]">
          <Info size={15} className="text-[#EE4D2D] shrink-0" />
          <span>
            Insights summarize historical transactions between{" "}
            <strong className="text-[#222222]">{getMonthLabel(selectedMonth)}</strong> and{" "}
            <strong className="text-[#222222]">{getMonthLabel(comparisonMonth)}</strong>.
          </span>
        </div>

        {/* 4 Summary Cards */}
        <section aria-label="Monthly comparison summary" className="grid grid-cols-2 gap-2.5">
          <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-[#FFE4D9]">
            <p className="text-[11px] text-[#757575]">
              {selectedMonth === "2026-11" ? "Current Month" : "Selected Month"} (
              {getShortMonthLabel(selectedMonth)})
            </p>
            <p className="text-base font-extrabold text-[#222222] tabular-nums mt-1">
              {formatIDR(currentSummary.totalExpenses)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
            <p className="text-[11px] text-[#757575]">
              {selectedMonth === "2026-11" ? "Previous Month" : "Comparison Month"} (
              {getShortMonthLabel(comparisonMonth)})
            </p>
            <p className="text-base font-bold text-[#757575] tabular-nums mt-1">
              {formatIDR(compareSummary.totalExpenses)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
            <p className="text-[11px] text-[#757575]">Spending Difference</p>
            <p
              className={`text-base font-extrabold tabular-nums mt-1 ${
                isDecrease ? "text-[#00B14F]" : "text-[#222222]"
              }`}
            >
              {formatSignedDiffIDR(spendingDiff)}
            </p>
            <p className="text-[10px] text-[#757575] mt-0.5">
              {spendingDiff > 0
                ? "Spending increase"
                : spendingDiff < 0
                  ? "Spending decrease"
                  : "No change"}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
            <p className="text-[11px] text-[#757575]">Percentage Change</p>
            <div className="flex items-center gap-1.5 mt-1">
              {isDecrease ? (
                <TrendingDown size={16} className="text-[#00B14F]" />
              ) : (
                <TrendingUp size={16} className="text-[#EE4D2D]" />
              )}
              <p
                className={`text-base font-extrabold tabular-nums ${
                  isDecrease ? "text-[#00B14F]" : "text-[#EE4D2D]"
                }`}
              >
                {formatSignedPercent(percentageChange)}
              </p>
            </div>
            <p className="text-[10px] text-[#757575] mt-0.5">
              vs {getShortMonthLabel(comparisonMonth)}
            </p>
          </div>
        </section>

        {/* Monthly Comparison Bar Chart */}
        <section
          aria-label="Monthly comparison bar chart"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Monthly Comparison Chart</h2>
              <p className="text-[11px] text-[#757575]">Tap a bar to switch selected month</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold">
              <span className="inline-flex items-center gap-1 text-[#EE4D2D]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#EE4D2D]" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1 text-[#757575]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#CBD5E1]" />
                Comparison
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 px-6 pt-4 pb-2 items-end h-48 bg-[#F5F6F8]/70 rounded-2xl">
            {(
              [
                { month: "2026-10" as MonthKey, total: octSummary.totalExpenses },
                { month: "2026-11" as MonthKey, total: novSummary.totalExpenses },
              ] as const
            ).map((bar) => {
              const isSelected = selectedMonth === bar.month;
              const heightPct =
                bar.total === 0 ? 4 : Math.max(18, Math.round((bar.total / maxMonthBar) * 100));
              return (
                <button
                  key={bar.month}
                  type="button"
                  onClick={() => setSelectedMonth(bar.month)}
                  className="flex flex-col items-center justify-end h-full group focus:outline-none"
                >
                  <span
                    className={`text-xs font-extrabold tabular-nums mb-2 ${
                      isSelected ? "text-[#EE4D2D]" : "text-[#757575]"
                    }`}
                  >
                    {formatIDR(bar.total)}
                  </span>
                  <div className="w-full max-w-[76px] h-28 flex items-end justify-center">
                    <div
                      className={`w-full rounded-t-2xl transition-all duration-300 ${
                        isSelected
                          ? "bg-[#EE4D2D] shadow-[0_4px_12px_rgba(238,77,45,0.28)]"
                          : "bg-[#CBD5E1] group-hover:bg-[#94A3B8]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs mt-2 ${
                      isSelected ? "font-extrabold text-[#222222]" : "font-semibold text-[#757575]"
                    }`}
                  >
                    {getShortMonthLabel(bar.month)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Highest Spending Category & Descriptive Monthly Summary */}
        <section
          aria-label="Spending highlights"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-3"
        >
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF0EB] border border-[#FFE4D9]">
            <div className="flex items-center gap-3 min-w-0">
              <CategoryIcon category={highestCategory.category} selected />
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#EE4D2D]">
                  <Award size={12} />
                  <span>Highest Spending Category</span>
                </div>
                <p className="text-sm font-extrabold text-[#222222] truncate mt-0.5">
                  {currentSummary.totalExpenses > 0
                    ? highestCategory.category
                    : "No expenses recorded yet"}
                </p>
                <p className="text-[11px] text-[#757575] tabular-nums">
                  {formatIDR(highestCategory.spending)} (
                  {formatPercent(highestCategory.shareOfTotal)} of monthly total)
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#F5F6F8] rounded-2xl p-3.5">
            <h3 className="text-xs font-bold text-[#222222] mb-1">
              Descriptive Monthly Spending Summary
            </h3>
            <p className="text-xs text-[#757575] leading-relaxed">
              {currentSummary.totalExpenses === 0 && compareSummary.totalExpenses === 0 ? (
                <>
                  Both <strong className="text-[#222222]">{getMonthLabel(selectedMonth)}</strong>{" "}
                  and <strong className="text-[#222222]">{getMonthLabel(comparisonMonth)}</strong>{" "}
                  are currently at <strong className="text-[#222222]">Rp0</strong>. Make a Transfer,
                  Top Up, or QRIS payment to evaluate monthly spending changes.
                </>
              ) : (
                <>
                  In <strong className="text-[#222222]">{getMonthLabel(selectedMonth)}</strong>,
                  total recorded expenses reached{" "}
                  <strong className="text-[#222222] tabular-nums">
                    {formatIDR(currentSummary.totalExpenses)}
                  </strong>
                  , representing a{" "}
                  <strong className="text-[#222222] tabular-nums">
                    {formatPercent(Math.abs(percentageChange))}
                  </strong>{" "}
                  ({formatIDR(Math.abs(spendingDiff))}){" "}
                  {spendingDiff >= 0 ? "increase" : "decrease"} compared to{" "}
                  <strong className="text-[#222222]">{getMonthLabel(comparisonMonth)}</strong> (
                  {formatIDR(compareSummary.totalExpenses)}).{" "}
                  <strong className="text-[#222222]">{highestCategory.category}</strong> accounted
                  for the largest share of spending, while{" "}
                  <strong className="text-[#222222]">{largestIncreaseCat.category}</strong> recorded
                  a {formatSignedDiffIDR(largestIncreaseCat.diff)} change between periods.
                </>
              )}
            </p>
          </div>
        </section>

        {/* Category Spending Analysis (Clickable with Related Transactions) */}
        <section
          aria-label="Category spending analysis"
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100"
        >
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[#222222]">Category Spending Analysis</h2>
            <p className="text-[11px] text-[#757575]">
              Tap any category to inspect changes and open related transactions
            </p>
          </div>

          <div className="space-y-2.5">
            {categoryComparisons.map((item) => {
              const isExpanded = expandedCategory === item.category;
              const currBarWidth =
                item.currentSpending === 0
                  ? 0
                  : Math.max(4, (item.currentSpending / maxCatBar) * 100);
              const prevBarWidth =
                item.previousSpending === 0
                  ? 0
                  : Math.max(4, (item.previousSpending / maxCatBar) * 100);
              const itemDecrease = item.diff < 0;

              const catTransactions = transactions
                .filter(
                  (t) =>
                    t.month === selectedMonth &&
                    t.type === "expense" &&
                    t.category === item.category,
                )
                .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

              return (
                <div
                  key={item.category}
                  className={`rounded-2xl border transition-colors ${
                    isExpanded ? "border-[#FFD5C4] bg-[#FFF0EB]/35" : "border-gray-100 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCategory((curr) => (curr === item.category ? null : item.category))
                    }
                    className="w-full p-3 text-left"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CategoryIcon category={item.category} size="sm" selected={isExpanded} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#222222] truncate">
                            {item.category}
                          </p>
                          <p className="text-[11px] text-[#757575] tabular-nums">
                            {getShortMonthLabel(selectedMonth)}:{" "}
                            <strong className="text-[#222222]">
                              {formatIDR(item.currentSpending)}
                            </strong>{" "}
                            vs {formatIDR(item.previousSpending)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="text-right">
                          <p
                            className={`text-xs font-extrabold tabular-nums ${
                              itemDecrease
                                ? "text-[#00B14F]"
                                : item.diff > 0
                                  ? "text-[#EE4D2D]"
                                  : "text-[#757575]"
                            }`}
                          >
                            {formatSignedDiffIDR(item.diff)}
                          </p>
                          <p
                            className={`text-[10px] font-bold tabular-nums ${
                              itemDecrease
                                ? "text-[#00B14F]"
                                : item.diff > 0
                                  ? "text-[#EE4D2D]"
                                  : "text-[#757575]"
                            }`}
                          >
                            {formatSignedPercent(item.pct)}
                          </p>
                        </div>
                        {isExpanded ? (
                          <ChevronUp size={15} className="text-[#757575]" />
                        ) : (
                          <ChevronDown size={15} className="text-[#757575]" />
                        )}
                      </div>
                    </div>

                    {/* Dual Comparison Bars */}
                    <div className="space-y-1">
                      <div className="w-full h-1.5 bg-[#FFF0EB] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#EE4D2D]"
                          style={{ width: `${currBarWidth}%` }}
                        />
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#94A3B8]"
                          style={{ width: `${prevBarWidth}%` }}
                        />
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-3 pb-3 pt-2 border-t border-[#FFE4D9] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#222222]">
                          {getMonthLabel(selectedMonth)} Transactions ({catTransactions.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigateTo({ screen: "budget-detail", category: item.category })
                          }
                          className="text-[11px] font-bold text-[#EE4D2D] hover:underline"
                        >
                          Open Budget Detail
                        </button>
                      </div>

                      {catTransactions.length === 0 ? (
                        <p className="text-[11px] text-[#757575] py-1">
                          No transactions in this period.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {catTransactions.map((tx) => (
                            <button
                              key={tx.id}
                              type="button"
                              onClick={() =>
                                navigateTo({ screen: "transaction-detail", transactionId: tx.id })
                              }
                              className="w-full flex items-center justify-between gap-2 p-2 rounded-xl bg-white hover:bg-[#F5F6F8] border border-gray-100 text-left transition-colors"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#222222] truncate">
                                  {tx.merchant}
                                </p>
                                <p className="text-[10px] text-[#757575]">
                                  {formatDisplayDate(tx.date)} • {tx.description}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-[#222222] tabular-nums shrink-0">
                                {formatTransactionAmount(tx.amount, tx.type)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
