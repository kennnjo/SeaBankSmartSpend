import { RotateCcw, Search, SearchX, X } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import MonthSelector from "../components/MonthSelector";
import { useSmartSpend } from "../context/SmartSpendContext";
import { CategoryName, Transaction } from "../types/smartspend";
import {
  CATEGORIES,
  formatFullDateGroup,
  formatIDR,
  formatTransactionAmount,
} from "../utils/categorizer";

const FILTER_CHIPS: (CategoryName | "All")[] = ["All", ...CATEGORIES];

export default function TransactionHistoryScreen() {
  const {
    transactions,
    selectedMonth,
    setSelectedMonth,
    historyCategoryFilter,
    setHistoryCategoryFilter,
    historySearchQuery,
    setHistorySearchQuery,
    navigateTo,
  } = useSmartSpend();

  const query = historySearchQuery.trim().toLowerCase();
  const hasActiveFilter = historyCategoryFilter !== "All" || query.length > 0;

  const filteredTransactions = transactions
    .filter((tx) => tx.month === selectedMonth)
    .filter((tx) => {
      if (historyCategoryFilter !== "All") {
        if (tx.type !== "expense" || tx.category !== historyCategoryFilter) {
          return false;
        }
      }
      if (query) {
        const matchMerchant = tx.merchant.toLowerCase().includes(query);
        const matchDesc = tx.description.toLowerCase().includes(query);
        const matchCategory = tx.category.toLowerCase().includes(query);
        const matchId = tx.id.toLowerCase().includes(query);
        return matchMerchant || matchDesc || matchCategory || matchId;
      }
      return true;
    })
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const groupedByDate = filteredTransactions.reduce<Record<string, Transaction[]>>((acc, tx) => {
    if (!acc[tx.date]) acc[tx.date] = [];
    acc[tx.date].push(tx);
    return acc;
  }, {});

  const dateKeys = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const matchingExpenseTotal = filteredTransactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const handleResetFilters = () => {
    setHistoryCategoryFilter("All");
    setHistorySearchQuery("");
  };

  return (
    <div className="pb-6">
      {/* Sticky Header + Search + Category Filter Chips */}
      <header className="bg-white px-4 pt-4 pb-3 border-b border-gray-100 sticky top-0 z-20 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-extrabold text-[#222222]">Transaction History</h1>
            <p className="text-[11px] text-[#757575]">Auto-categorized by keyword rules</p>
          </div>
          <MonthSelector value={selectedMonth} onChange={setSelectedMonth} compact />
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search
            size={16}
            className="text-[#757575] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={historySearchQuery}
            onChange={(e) => setHistorySearchQuery(e.target.value)}
            placeholder="Search merchant or description..."
            aria-label="Search transactions"
            className="w-full bg-[#F5F6F8] text-xs text-[#222222] placeholder:text-[#757575] pl-9 pr-9 py-2.5 rounded-xl border border-transparent focus:border-[#EE4D2D] focus:bg-white focus:outline-none transition-colors"
          />
          {historySearchQuery && (
            <button
              type="button"
              onClick={() => setHistorySearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-[#757575]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_CHIPS.map((chip) => {
            const isSelected = historyCategoryFilter === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setHistoryCategoryFilter(chip)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  isSelected
                    ? "bg-[#EE4D2D] text-white shadow-xs"
                    : "bg-[#F5F6F8] text-[#757575] hover:bg-[#FFF0EB] hover:text-[#EE4D2D]"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </header>

      <div className="px-4 pt-3.5 space-y-3.5">
        {/* Summary & Reset Bar */}
        <div className="flex items-center justify-between text-xs px-1">
          <span className="text-[#757575]">
            Showing <strong className="text-[#222222]">{filteredTransactions.length}</strong>{" "}
            {filteredTransactions.length === 1 ? "record" : "records"} • Expenses:{" "}
            <strong className="text-[#222222] tabular-nums">
              {formatIDR(matchingExpenseTotal)}
            </strong>
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EE4D2D] hover:text-[#FF5722]"
            >
              <RotateCcw size={12} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Grouped List or Empty State */}
        {dateKeys.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center mx-auto mb-3">
              <SearchX size={26} />
            </div>
            <h2 className="text-sm font-bold text-[#222222] mb-1">
              {hasActiveFilter ? "No matching transactions" : "No transactions yet"}
            </h2>
            <p className="text-xs text-[#757575] max-w-[250px] mx-auto mb-4">
              {hasActiveFilter
                ? "We could not find any transactions matching your current search or category filter."
                : "Transactions from Transfer, Top Up, and QRIS will be listed here with full details."}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="py-2.5 px-5 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {dateKeys.map((dateKey) => (
              <section
                key={dateKey}
                className="bg-white rounded-2xl p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.03)] border border-gray-100"
              >
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#757575] mb-2 px-1">
                  {formatFullDateGroup(dateKey)}
                </h2>
                <div className="divide-y divide-gray-100">
                  {groupedByDate[dateKey].map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() =>
                        navigateTo({ screen: "transaction-detail", transactionId: tx.id })
                      }
                      className="w-full py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/70 rounded-xl px-1.5 -mx-1.5 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryIcon
                          category={tx.category}
                          type={tx.type}
                          isSavingsInterest={tx.incomeLabel === "Savings Interest"}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-[#222222] truncate">
                              {tx.merchant}
                            </p>
                            {tx.isManuallyCategorized && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FFE4D9] text-[#EE4D2D] shrink-0">
                                Edited
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#757575] truncate mt-0.5">
                            {tx.description}
                          </p>
                          {tx.location && (
                            <p className="text-[10px] text-[#757575] truncate mt-0.5">
                              Location: {tx.location}
                            </p>
                          )}
                          <div className="flex items-center gap-1.5 mt-1">
                            <span
                              className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                tx.type === "income"
                                  ? "bg-[#E8F8EE] text-[#00B14F]"
                                  : "bg-[#FFF0EB] text-[#EE4D2D]"
                              }`}
                            >
                              {tx.type === "income" ? tx.incomeLabel : tx.category}
                            </span>
                            {tx.paymentChannel && (
                              <span className="inline-block text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#F5F6F8] text-[#757575]">
                                {tx.paymentChannel}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p
                          className={`text-xs font-extrabold tabular-nums ${
                            tx.type === "income" ? "text-[#00B14F]" : "text-[#222222]"
                          }`}
                        >
                          {formatTransactionAmount(tx.amount, tx.type)}
                        </p>
                        <p className="text-[10px] text-[#757575] mt-0.5">{tx.time}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
