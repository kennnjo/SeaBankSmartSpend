import { AlertTriangle, ArrowRight, X } from "lucide-react";
import { useSmartSpend } from "../context/SmartSpendContext";
import { formatIDR, formatPercent, getMonthLabel } from "../utils/categorizer";
import CategoryIcon from "./CategoryIcon";

export default function BudgetAlertModal() {
  const { activeAlertModal, closeAlertModal, dismissNotification, navigateTo, setSelectedMonth } =
    useSmartSpend();

  if (!activeAlertModal) return null;

  const progressWidth = Math.min(100, Math.max(0, activeAlertModal.utilization));
  const isOverspent = activeAlertModal.remaining < 0;

  const handleViewBudget = () => {
    const targetMonth = activeAlertModal.month;
    const targetCategory = activeAlertModal.category;
    closeAlertModal();
    setSelectedMonth(targetMonth);
    navigateTo({ screen: "budget-detail", category: targetCategory });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-alert-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[1px] p-3 sm:p-4"
      onClick={closeAlertModal}
    >
      <div
        className="w-full max-w-[385px] bg-white rounded-3xl p-5 shadow-2xl border border-[#FFE4D9]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#EE4D2D] bg-[#FFF0EB] px-2 py-0.5 rounded-full">
                Budget Alert • {getMonthLabel(activeAlertModal.month)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAlertModal}
            aria-label="Close alert modal"
            className="w-8 h-8 rounded-full bg-[#F5F6F8] text-[#757575] hover:text-[#222222] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <h2
          id="budget-alert-modal-title"
          className="text-base font-bold text-[#222222] leading-snug mb-1.5"
        >
          {activeAlertModal.title}
        </h2>
        <p className="text-xs text-[#757575] leading-relaxed mb-4">{activeAlertModal.message}</p>

        <div className="bg-[#FFF0EB] rounded-2xl p-4 mb-4 border border-[#FFE4D9]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <CategoryIcon category={activeAlertModal.category} size="sm" selected />
              <div>
                <p className="text-xs text-[#757575]">Category</p>
                <p className="text-sm font-bold text-[#222222]">{activeAlertModal.category}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#757575]">Utilization</p>
              <p className="text-base font-extrabold text-[#EE4D2D] tabular-nums">
                {formatPercent(activeAlertModal.utilization)}
              </p>
            </div>
          </div>

          <div className="w-full h-2.5 bg-white rounded-full overflow-hidden mb-3">
            <div
              className="h-full rounded-full bg-[#EE4D2D] transition-all duration-300"
              style={{ width: `${progressWidth}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#FFE4D9]">
            <div>
              <p className="text-[11px] text-[#757575]">Current Spending</p>
              <p className="text-xs font-bold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(activeAlertModal.spending)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#757575]">Budget Limit</p>
              <p className="text-xs font-bold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(activeAlertModal.budget)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#757575]">
                {isOverspent ? "Overspent" : "Remaining"}
              </p>
              <p
                className={`text-xs font-bold tabular-nums mt-0.5 ${
                  isOverspent ? "text-[#DC2626]" : "text-[#EE4D2D]"
                }`}
              >
                {formatIDR(Math.abs(activeAlertModal.remaining))}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => dismissNotification(activeAlertModal.id)}
            className="py-2.5 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#F5F6F8] text-xs font-semibold text-[#222222] transition-colors"
          >
            Dismiss
          </button>
          <button
            type="button"
            onClick={handleViewBudget}
            className="py-2.5 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <span>View Budget</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
