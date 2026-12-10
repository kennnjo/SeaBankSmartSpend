import React, { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategoryName } from "../types/smartspend";
import {
  CATEGORIES,
  formatIDR,
  formatNumberWithDots,
  formatPercent,
  getMonthLabel,
  parseRupiahInput,
} from "../utils/categorizer";

const PRESET_AMOUNTS = [400_000, 500_000, 750_000, 1_000_000, 1_250_000, 1_500_000];

export default function SetEditBudgetScreen() {
  const { currentNav, selectedMonth, budgets, getMonthSummary, updateCategoryBudget, goBack } =
    useSmartSpend();

  const isEditMode = currentNav.budgetFormMode === "edit";
  const initialCategory: CategoryName = currentNav.category ?? "Food & Beverage";

  const [selectedCategory, setSelectedCategory] = useState<CategoryName>(initialCategory);
  const [rawAmount, setRawAmount] = useState<string>(() => {
    if (isEditMode) {
      const existing = budgets[selectedMonth]?.[initialCategory] ?? 0;
      return existing > 0 ? formatNumberWithDots(String(existing)) : "";
    }
    return "";
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const cat = currentNav.category ?? "Food & Beverage";
    setSelectedCategory(cat);
    if (currentNav.budgetFormMode === "edit") {
      const existing = budgets[selectedMonth]?.[cat] ?? 0;
      setRawAmount(existing > 0 ? formatNumberWithDots(String(existing)) : "");
    } else {
      setRawAmount("");
    }
    setErrorMsg(null);
  }, [currentNav.category, currentNav.budgetFormMode, selectedMonth, budgets]);

  const summary = getMonthSummary(selectedMonth);
  const catSummary = summary.categories.find((c) => c.category === selectedCategory)!;

  const handleCategorySelect = (cat: CategoryName) => {
    setSelectedCategory(cat);
    setErrorMsg(null);
    if (isEditMode) {
      const existing = budgets[selectedMonth]?.[cat] ?? 0;
      setRawAmount(existing > 0 ? formatNumberWithDots(String(existing)) : "");
    }
  };

  const handleInputChange = (val: string) => {
    setErrorMsg(null);
    const trimmed = val.trimStart();
    // Preserve minus sign or raw characters if user is typing to test validation,
    // while auto-formatting clean positive digits with Indonesian dot separators
    if (/^\d[\d.]*$/.test(trimmed)) {
      const digits = trimmed.replace(/\./g, "");
      setRawAmount(formatNumberWithDots(digits));
    } else {
      setRawAmount(trimmed);
    }
  };

  const parsedPreview = parseRupiahInput(rawAmount);
  const hasValidPreview =
    !parsedPreview.isEmpty && !parsedPreview.isInvalidNumber && parsedPreview.value > 0;
  const simulatedUtilization = hasValidPreview
    ? (catSummary.spending / parsedPreview.value) * 100
    : 0;
  const simulatedRemaining = hasValidPreview ? parsedPreview.value - catSummary.spending : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseRupiahInput(rawAmount);

    if (parsed.isEmpty) {
      setErrorMsg("Budget amount cannot be empty. Please enter an amount in Rupiah.");
      return;
    }
    if (parsed.isInvalidNumber) {
      setErrorMsg("Please enter a valid numeric Indonesian Rupiah amount.");
      return;
    }
    if (parsed.value === 0) {
      setErrorMsg("Zero budget is not allowed. Please enter an amount greater than Rp0.");
      return;
    }
    if (parsed.value < 0) {
      setErrorMsg("Negative values are not allowed. Please enter a positive Rupiah amount.");
      return;
    }

    updateCategoryBudget(selectedMonth, selectedCategory, parsed.value);
    goBack("budget");
  };

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack("budget")}
          aria-label="Cancel and go back"
          className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-[#222222]">
            {isEditMode ? "Edit Monthly Budget" : "Set Monthly Budget"}
          </h1>
          <p className="text-[11px] text-[#757575]">{getMonthLabel(selectedMonth)}</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} noValidate className="px-4 pt-4 space-y-4">
        {/* Category Selector */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <label className="block text-xs font-bold text-[#222222] mb-2.5">
            1. Select Spending Category
          </label>
          <div className="grid grid-cols-1 gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const info = summary.categories.find((c) => c.category === cat)!;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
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
                        Current limit: {formatIDR(info.budget)}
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
        </section>

        {/* Current Spending Display */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-[#FFE4D9]">
          <p className="text-xs font-bold text-[#222222] mb-2">
            Current {selectedCategory} Activity ({getMonthLabel(selectedMonth)})
          </p>
          <div className="grid grid-cols-2 gap-3 bg-[#FFF0EB] rounded-2xl p-3">
            <div>
              <p className="text-[11px] text-[#757575]">Current Spending</p>
              <p className="text-base font-extrabold text-[#222222] tabular-nums mt-0.5">
                {formatIDR(catSummary.spending)}
              </p>
            </div>
            <div className="border-l border-[#FFD5C4] pl-3">
              <p className="text-[11px] text-[#757575]">Existing Limit</p>
              <p className="text-base font-bold text-[#EE4D2D] tabular-nums mt-0.5">
                {formatIDR(catSummary.budget)}
              </p>
            </div>
          </div>
        </section>

        {/* Budget Amount Input */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <label
            htmlFor="budget-amount-input"
            className="block text-xs font-bold text-[#222222] mb-2"
          >
            2. Monthly Budget Amount (IDR)
          </label>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-[#222222]">
              Rp
            </span>
            <input
              id="budget-amount-input"
              type="text"
              inputMode="numeric"
              value={rawAmount}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="e.g. 1.000.000"
              className={`w-full pl-10 pr-4 py-3 rounded-2xl text-base font-extrabold text-[#222222] tabular-nums border bg-[#F5F6F8] focus:bg-white focus:outline-none transition-colors ${
                errorMsg
                  ? "border-[#DC2626] focus:border-[#DC2626]"
                  : "border-gray-200 focus:border-[#EE4D2D]"
              }`}
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-2.5 flex items-start gap-2 text-xs font-medium text-[#DC2626] bg-[#FEE2E2]/60 p-2.5 rounded-xl"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Rupiah Presets */}
          <div className="mt-3">
            <p className="text-[11px] text-[#757575] mb-2">Quick select amount:</p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setRawAmount(formatNumberWithDots(String(preset)));
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] hover:text-[#EE4D2D] border border-gray-200/70 tabular-nums transition-colors"
                >
                  {formatIDR(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Live Recalculation Preview */}
          {hasValidPreview && (
            <div className="mt-4 pt-3.5 border-t border-gray-100 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#757575]">Projected Utilization</span>
                <span
                  className={`font-extrabold tabular-nums ${
                    simulatedUtilization >= 80 ? "text-[#EE4D2D]" : "text-[#00B14F]"
                  }`}
                >
                  {formatPercent(simulatedUtilization)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#757575]">
                  {simulatedRemaining >= 0 ? "Projected Remaining" : "Projected Overspending"}
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    simulatedRemaining >= 0 ? "text-[#222222]" : "text-[#DC2626]"
                  }`}
                >
                  {formatIDR(Math.abs(simulatedRemaining))}
                </span>
              </div>
              {simulatedUtilization >= 80 && (
                <p className="text-[11px] text-[#EE4D2D] font-medium pt-0.5">
                  Note: Current spending is at or above 80% of this budget, so a Budget Alert will
                  be active.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => goBack("budget")}
            className="py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#F5F6F8] text-xs font-bold text-[#222222] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="py-3 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <CheckCircle2 size={15} />
            <span>Save Budget</span>
          </button>
        </div>
      </form>
    </div>
  );
}
