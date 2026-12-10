import { AlertTriangle, ArrowLeft, CheckCircle2, Edit3, ReceiptText } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategoryName } from "../types/smartspend";
import {
  formatDisplayDate,
  formatIDR,
  formatPercent,
  formatTransactionAmount,
  getMonthLabel,
} from "../utils/categorizer";

export default function BudgetDetailScreen() {
  const { currentNav, selectedMonth, transactions, getMonthSummary, navigateTo, goBack } =
    useSmartSpend();

  const category: CategoryName = currentNav.category ?? "Food & Beverage";
  const summary = getMonthSummary(selectedMonth);
  const catSummary =
    summary.categories.find((c) => c.category === category) ?? summary.categories[0];

  const relatedTransactions = [...transactions]
    .filter(
      (t) =>
        t.month === selectedMonth && t.type === "expense" && t.category === catSummary.category,
    )
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const barWidth = Math.min(100, Math.max(0, catSummary.utilization));

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => goBack("budget")}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-base font-extrabold text-[#222222]">Budget Detail</h1>
            <p className="text-[11px] text-[#757575]">{getMonthLabel(selectedMonth)}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            navigateTo({
              screen: "budget-form",
              budgetFormMode: "edit",
              category: catSummary.category,
            })
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-xs font-bold transition-colors"
        >
          <Edit3 size={13} />
          <span>Edit Budget</span>
        </button>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Category Hero Card */}
        <section className="bg-white rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-gray-100">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <CategoryIcon category={catSummary.category} size="lg" selected />
              <div>
                <h2 className="text-base font-extrabold text-[#222222]">{catSummary.category}</h2>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full mt-1 ${
                    catSummary.budget <= 0
                      ? "bg-[#F5F6F8] text-[#757575]"
                      : catSummary.isOverspent
                        ? "bg-[#FEE2E2] text-[#DC2626]"
                        : catSummary.isAlert
                          ? "bg-[#FFE4D9] text-[#EE4D2D]"
                          : "bg-[#E8F8EE] text-[#2E7D32]"
                  }`}
                >
                  {catSummary.isAlert ? <AlertTriangle size={12} /> : <CheckCircle2 size={12} />}
                  <span>
                    {catSummary.budget <= 0
                      ? "No Budget Set"
                      : catSummary.isOverspent
                        ? "Budget Exceeded"
                        : catSummary.isAlert
                          ? "Approaching Limit (80%+)"
                          : "Within Budget"}
                  </span>
                </span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xl font-extrabold text-[#EE4D2D] tabular-nums">
                {formatPercent(catSummary.utilization)}
              </p>
              <p className="text-[11px] text-[#757575]">used</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="relative w-full h-3 bg-[#FFF0EB] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
                style={{ width: `${barWidth}%` }}
              />
              <span
                title="80% Alert Threshold"
                className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-[#222222]/30"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#757575] mt-1">
              <span>0%</span>
              <span>80% Alert Threshold</span>
              <span>100%</span>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5 bg-[#F5F6F8] rounded-2xl p-3.5 mb-4">
            <div>
              <p className="text-[11px] text-[#757575]">Total Spending</p>
              <p className="text-xs font-extrabold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(catSummary.spending)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#757575]">Budget Limit</p>
              <p className="text-xs font-extrabold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(catSummary.budget)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#757575]">
                {catSummary.remaining >= 0 ? "Remaining" : "Overspent"}
              </p>
              <p
                className={`text-xs font-extrabold tabular-nums mt-0.5 ${
                  catSummary.remaining >= 0 ? "text-[#00B14F]" : "text-[#DC2626]"
                }`}
              >
                {formatIDR(Math.abs(catSummary.remaining))}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigateTo({
                screen: "budget-form",
                budgetFormMode: "edit",
                category: catSummary.category,
              })
            }
            className="w-full py-3 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <Edit3 size={14} />
            <span>Edit {catSummary.category} Budget</span>
          </button>
        </section>

        {/* Related Transactions */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ReceiptText size={16} className="text-[#EE4D2D]" />
              <h3 className="text-sm font-bold text-[#222222]">
                Related Transactions ({relatedTransactions.length})
              </h3>
            </div>
            <span className="text-xs font-bold text-[#222222] tabular-nums">
              {formatIDR(catSummary.spending)}
            </span>
          </div>

          {relatedTransactions.length === 0 ? (
            <p className="text-xs text-[#757575] py-6 text-center">
              No outgoing transactions recorded in {catSummary.category} for{" "}
              {getMonthLabel(selectedMonth)}.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {relatedTransactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigateTo({ screen: "transaction-detail", transactionId: tx.id })}
                  className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/70 rounded-xl px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={tx.category} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#222222] truncate">{tx.merchant}</p>
                      <p className="text-[11px] text-[#757575] truncate">{tx.description}</p>
                      <p className="text-[10px] text-[#757575] mt-0.5">
                        {formatDisplayDate(tx.date)} • {tx.time}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#222222] tabular-nums shrink-0">
                    {formatTransactionAmount(tx.amount, tx.type)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
