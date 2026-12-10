import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Edit3, Info, Sparkles, Tag } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategoryName } from "../types/smartspend";
import {
  CATEGORIES,
  formatDisplayDate,
  formatIDR,
  formatPercent,
  formatTransactionAmount,
  getMonthLabel,
} from "../utils/categorizer";

export default function TransactionDetailScreen() {
  const {
    currentNav,
    transactions,
    updateTransactionCategory,
    getMonthSummary,
    navigateTo,
    goBack,
  } = useSmartSpend();

  const tx = transactions.find((t) => t.id === currentNav.transactionId) ?? transactions[0] ?? null;

  const [isEditing, setIsEditing] = useState(false);
  const [draftCategory, setDraftCategory] = useState<CategoryName>(
    tx ? tx.category : "Food & Beverage",
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (tx) {
      setDraftCategory(tx.category);
      setIsEditing(false);
      setSavedBanner(null);
    }
  }, [tx?.id]);

  if (!tx) {
    return (
      <div className="p-6 text-center">
        <p className="text-xs text-[#757575] mb-3">No transaction selected.</p>
        <button
          type="button"
          onClick={() => goBack("transactions")}
          className="px-4 py-2 rounded-xl bg-[#EE4D2D] text-white text-xs font-bold"
        >
          Back to Transactions
        </button>
      </div>
    );
  }

  const monthSummary = getMonthSummary(tx.month);
  const currentCatSummary = monthSummary.categories.find((c) => c.category === tx.category);
  const targetCatSummary = monthSummary.categories.find((c) => c.category === draftCategory);

  const previewTargetSpending =
    targetCatSummary && draftCategory !== tx.category
      ? targetCatSummary.spending + tx.amount
      : (targetCatSummary?.spending ?? 0);
  const previewTargetUtil =
    targetCatSummary && targetCatSummary.budget > 0
      ? (previewTargetSpending / targetCatSummary.budget) * 100
      : 0;

  const handleSave = () => {
    updateTransactionCategory(tx.id, draftCategory);
    setIsEditing(false);
    setSavedBanner(
      `Saved! This transaction is now categorized under "${draftCategory}". Dashboard and monthly budgets have been updated.`,
    );
  };

  const handleCancel = () => {
    setDraftCategory(tx.category);
    setIsEditing(false);
  };

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack("transactions")}
          aria-label="Go back"
          className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-[#222222]">Transaction Detail</h1>
          <p className="text-[11px] text-[#757575]">{getMonthLabel(tx.month)}</p>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {savedBanner && (
          <div className="bg-[#E8F8EE] border border-[#00B14F]/25 rounded-2xl p-3.5 flex items-start gap-2.5">
            <CheckCircle2 size={18} className="text-[#00B14F] shrink-0 mt-0.5" />
            <div className="text-xs text-[#222222] leading-relaxed">{savedBanner}</div>
          </div>
        )}

        {/* Main Receipt Summary Card */}
        <section className="bg-white rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-gray-100 text-center">
          <div className="flex justify-center mb-3">
            <CategoryIcon
              category={tx.category}
              type={tx.type}
              isSavingsInterest={tx.incomeLabel === "Savings Interest"}
              size="lg"
            />
          </div>
          <h2 className="text-base font-extrabold text-[#222222]">{tx.merchant}</h2>
          <p className="text-xs text-[#757575] mt-0.5">{tx.description}</p>

          <p
            className={`text-2xl font-extrabold tabular-nums mt-3 ${
              tx.type === "income" ? "text-[#00B14F]" : "text-[#222222]"
            }`}
          >
            {formatTransactionAmount(tx.amount, tx.type)}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F8EE] text-[#2E7D32] text-[11px] font-semibold mt-2.5">
            <CheckCircle2 size={13} />
            <span>Completed</span>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 space-y-2.5 text-left text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#757575]">Date & Time</span>
              <span className="font-semibold text-[#222222]">
                {formatDisplayDate(tx.date)}, {tx.time} WIB
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#757575]">Transaction ID</span>
              <span className="font-mono text-[11px] font-semibold text-[#222222]">{tx.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#757575]">Transaction Type</span>
              <span className="font-semibold text-[#222222]">
                {tx.type === "income" ? (tx.incomeLabel ?? "Incoming Funds") : "Outgoing Expense"}
              </span>
            </div>
            {tx.location && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#757575] shrink-0">Where / Channel</span>
                <span className="font-semibold text-[#222222] text-right truncate">
                  {tx.location}
                </span>
              </div>
            )}
            {tx.type === "expense" && (
              <div className="flex items-center justify-between">
                <span className="text-[#757575]">Categorization Source</span>
                <span className="font-semibold text-[#EE4D2D] inline-flex items-center gap-1">
                  <Sparkles size={12} />
                  {tx.isManuallyCategorized
                    ? "Manual Correction"
                    : tx.matchedKeyword
                      ? `Rule: "${tx.matchedKeyword}"`
                      : "Default Rule (Others)"}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Category Section */}
        {tx.type === "expense" ? (
          <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-[#EE4D2D]" />
                <h3 className="text-sm font-bold text-[#222222]">Spending Category</h3>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-xs font-bold transition-colors"
                >
                  <Edit3 size={13} />
                  <span>Edit Category</span>
                </button>
              )}
            </div>

            {!isEditing ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FFF0EB]/70 border border-[#FFE4D9]">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={tx.category} size="sm" selected />
                    <div>
                      <p className="text-xs font-bold text-[#222222]">{tx.category}</p>
                      <p className="text-[11px] text-[#757575]">
                        {currentCatSummary
                          ? `Category total: ${formatIDR(currentCatSummary.spending)} (${formatPercent(
                              currentCatSummary.utilization,
                            )} of budget)`
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo({ screen: "budget-detail", category: tx.category })}
                  className="w-full py-2.5 px-4 rounded-xl border border-gray-200 hover:bg-[#F5F6F8] text-xs font-semibold text-[#222222] transition-colors"
                >
                  View {tx.category} Budget Detail
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#757575]">
                  Select the correct spending category for <strong>{tx.merchant}</strong>:
                </p>

                <div className="grid grid-cols-1 gap-2">
                  {CATEGORIES.map((cat) => {
                    const isSelected = draftCategory === cat;
                    const catInfo = monthSummary.categories.find((c) => c.category === cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDraftCategory(cat)}
                        className={`w-full p-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors ${
                          isSelected
                            ? "bg-[#FFE4D9] border-[#EE4D2D]"
                            : "bg-white hover:bg-[#FFF0EB]/50 border-gray-200"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <CategoryIcon category={cat} size="sm" selected={isSelected} />
                          <div>
                            <p className="text-xs font-bold text-[#222222]">{cat}</p>
                            <p className="text-[11px] text-[#757575] tabular-nums">
                              Current: {formatIDR(catInfo?.spending ?? 0)} /{" "}
                              {formatIDR(catInfo?.budget ?? 0)}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? "border-[#EE4D2D] bg-[#EE4D2D]" : "border-gray-300"
                          }`}
                        >
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {draftCategory !== tx.category && targetCatSummary && (
                  <div className="bg-[#F5F6F8] rounded-2xl p-3 text-xs text-[#222222]">
                    Moving <strong>{formatIDR(tx.amount)}</strong> to{" "}
                    <strong>{draftCategory}</strong> will update its monthly spending to{" "}
                    <strong className="tabular-nums">{formatIDR(previewTargetSpending)}</strong> (
                    <strong className="text-[#EE4D2D] tabular-nums">
                      {formatPercent(previewTargetUtil)}
                    </strong>{" "}
                    utilization).
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="py-2.5 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#F5F6F8] text-xs font-semibold text-[#222222]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="py-2.5 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="bg-white rounded-2xl p-4 border border-gray-100 flex items-start gap-2.5">
            <Info size={16} className="text-[#00B14F] shrink-0 mt-0.5" />
            <p className="text-xs text-[#757575] leading-relaxed">
              Incoming transfers and savings interest increase your account balance and are excluded
              from monthly spending budgets in SmartSpend.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
