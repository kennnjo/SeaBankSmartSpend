import { AlertTriangle, CheckCircle2, Edit3, Eye, Plus } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import MonthSelector from "../components/MonthSelector";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategorySummary } from "../types/smartspend";
import { formatIDR, formatPercent, getMonthLabel } from "../utils/categorizer";

function getStatusBadge(cat: CategorySummary) {
  if (cat.budget <= 0) {
    return {
      label: "No Budget Set",
      className: "bg-[#F5F6F8] text-[#757575]",
      isWarning: false,
    };
  }
  if (cat.isOverspent) {
    return {
      label: "Overspent",
      className: "bg-[#FEE2E2] text-[#DC2626]",
      isWarning: true,
    };
  }
  if (Math.round(cat.utilization * 10) / 10 === 100) {
    return {
      label: "Limit Reached",
      className: "bg-[#FFE4D9] text-[#EE4D2D]",
      isWarning: true,
    };
  }
  if (cat.isAlert) {
    return {
      label: "Almost Reached (80%+)",
      className: "bg-[#FFE4D9] text-[#EE4D2D]",
      isWarning: true,
    };
  }
  return {
    label: "Within Budget",
    className: "bg-[#E8F8EE] text-[#2E7D32]",
    isWarning: false,
  };
}

export default function BudgetManagementScreen() {
  const { selectedMonth, setSelectedMonth, getMonthSummary, navigateTo } = useSmartSpend();

  const summary = getMonthSummary(selectedMonth);
  const overallBarWidth = Math.min(100, Math.max(0, summary.overallUtilization));

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-extrabold text-[#222222]">Budget Management</h1>
            <p className="text-[11px] text-[#757575]">{getMonthLabel(selectedMonth)}</p>
          </div>
          <div className="flex items-center gap-2">
            <MonthSelector value={selectedMonth} onChange={setSelectedMonth} compact />
            <button
              type="button"
              onClick={() =>
                navigateTo({
                  screen: "budget-form",
                  budgetFormMode: "add",
                  category: "Food & Beverage",
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus size={14} />
              <span>Add Budget</span>
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Summary Cards */}
        <section aria-label="Budget summary" className="space-y-2.5">
          <div className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-[#757575]">Total Monthly Budget</span>
              <span className="text-xs font-extrabold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-0.5 rounded-full tabular-nums">
                {formatPercent(summary.overallUtilization)} utilized
              </span>
            </div>
            <p className="text-2xl font-extrabold text-[#222222] tabular-nums">
              {formatIDR(summary.totalBudget)}
            </p>

            <div className="w-full h-2.5 bg-[#FFF0EB] rounded-full overflow-hidden mt-3">
              <div
                className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
                style={{ width: `${overallBarWidth}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
              <p className="text-[11px] text-[#757575]">Total Spending</p>
              <p className="text-base font-extrabold text-[#222222] tabular-nums mt-1">
                {formatIDR(summary.totalExpenses)}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
              <p className="text-[11px] text-[#757575]">
                {summary.remainingBudget >= 0 ? "Remaining Budget" : "Overspent"}
              </p>
              <p
                className={`text-base font-extrabold tabular-nums mt-1 ${
                  summary.remainingBudget >= 0 ? "text-[#00B14F]" : "text-[#DC2626]"
                }`}
              >
                {formatIDR(Math.abs(summary.remainingBudget))}
              </p>
            </div>
          </div>
        </section>

        {/* Category Budget Cards */}
        <section aria-label="Category budgets" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-[#222222]">Category Limits</h2>
            <span className="text-[11px] text-[#757575]">Alert triggers at 80%</span>
          </div>

          {summary.categories.map((cat) => {
            const status = getStatusBadge(cat);
            const barWidth = Math.min(100, Math.max(0, cat.utilization));

            return (
              <div
                key={cat.category}
                onClick={() => navigateTo({ screen: "budget-detail", category: cat.category })}
                className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 hover:border-[#FFD5C4] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={cat.category} />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#222222] truncate">{cat.category}</h3>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${status.className}`}
                      >
                        {status.isWarning ? (
                          <AlertTriangle size={11} />
                        ) : (
                          <CheckCircle2 size={11} />
                        )}
                        <span>{status.label}</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-[#EE4D2D] tabular-nums">
                      {formatPercent(cat.utilization)}
                    </p>
                    <p className="text-[10px] text-[#757575]">utilization</p>
                  </div>
                </div>

                {/* Progress Bar with 80% Threshold Marker */}
                <div className="relative w-full h-2.5 bg-[#FFF0EB] rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
                    style={{ width: `${barWidth}%` }}
                  />
                  <span
                    title="80% Alert Threshold"
                    className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-[#222222]/25 pointer-events-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-2xl bg-[#F5F6F8] mb-3">
                  <div>
                    <p className="text-[10px] text-[#757575]">Spending</p>
                    <p className="text-xs font-bold text-[#222222] tabular-nums mt-0.5">
                      {formatIDR(cat.spending)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#757575]">Budget Limit</p>
                    <p className="text-xs font-bold text-[#222222] tabular-nums mt-0.5">
                      {formatIDR(cat.budget)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#757575]">
                      {cat.remaining >= 0 ? "Remaining" : "Overspent"}
                    </p>
                    <p
                      className={`text-xs font-bold tabular-nums mt-0.5 ${
                        cat.remaining >= 0 ? "text-[#00B14F]" : "text-[#DC2626]"
                      }`}
                    >
                      {formatIDR(Math.abs(cat.remaining))}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => navigateTo({ screen: "budget-detail", category: cat.category })}
                    className="py-2 px-3 rounded-xl border border-gray-200 bg-white hover:bg-[#F5F6F8] text-xs font-semibold text-[#222222] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye size={13} />
                    <span>View Detail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo({
                        screen: "budget-form",
                        budgetFormMode: "edit",
                        category: cat.category,
                      })
                    }
                    className="py-2 px-3 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit3 size={13} />
                    <span>Edit Budget</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
