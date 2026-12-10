import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BellOff,
  Check,
  CheckCheck,
  History,
  X,
} from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import { useSmartSpend } from "../context/SmartSpendContext";
import { BudgetAlertNotification } from "../types/smartspend";
import { formatIDR, formatPercent, getMonthLabel } from "../utils/categorizer";

export default function NotificationCenterScreen() {
  const {
    notifications,
    activeAlerts,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    openAlertModal,
    navigateTo,
    setSelectedMonth,
    goBack,
  } = useSmartSpend();

  const historyItems = notifications.filter((n) => n.isDismissed || n.isResolved);

  const handleViewBudget = (item: BudgetAlertNotification) => {
    markNotificationRead(item.id);
    setSelectedMonth(item.month);
    navigateTo({ screen: "budget-detail", category: item.category });
  };

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => goBack("home")}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] flex items-center justify-center"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-[#222222]">Notification Center</h1>
              {unreadNotificationCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#EE4D2D] text-white text-[10px] font-bold">
                  {unreadNotificationCount} unread
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#757575]">80% budget threshold alerts</p>
          </div>
        </div>

        {unreadNotificationCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-[11px] font-bold transition-colors"
          >
            <CheckCheck size={13} />
            <span>Mark all read</span>
          </button>
        )}
      </header>

      <div className="px-4 pt-4 space-y-5">
        {/* Active Budget Alerts */}
        <section aria-label="Active budget alerts" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#222222]">
              Active Budget Alerts ({activeAlerts.length})
            </h2>
            <span className="text-[11px] text-[#757575]">Tap alert to inspect modal</span>
          </div>

          {activeAlerts.length === 0 ? (
            <div className="bg-white rounded-3xl p-6 text-center border border-gray-100">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center mx-auto mb-2.5">
                <BellOff size={22} />
              </div>
              <p className="text-sm font-bold text-[#222222]">No active budget alerts</p>
              <p className="text-xs text-[#757575] mt-1">
                All active category budgets are currently below the 80% warning threshold or
                dismissed.
              </p>
            </div>
          ) : (
            activeAlerts.map((item) => {
              const barWidth = Math.min(100, Math.max(0, item.utilization));
              return (
                <div
                  key={item.id}
                  onClick={() => openAlertModal(item)}
                  className={`rounded-3xl p-4 border transition-colors cursor-pointer ${
                    item.isRead
                      ? "bg-white border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
                      : "bg-[#FFF0EB] border-[#FFD5C4] shadow-[0_2px_12px_rgba(238,77,45,0.08)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <span
                          aria-label="Unread alert"
                          className="w-2.5 h-2.5 rounded-full bg-[#EE4D2D] shrink-0"
                        />
                      )}
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FFE4D9] text-[#EE4D2D]">
                        {getMonthLabel(item.month)}
                      </span>
                      <span className="text-[11px] text-[#757575]">{item.timestamp}</span>
                    </div>

                    <button
                      type="button"
                      aria-label="Dismiss notification"
                      onClick={(e) => {
                        e.stopPropagation();
                        dismissNotification(item.id);
                      }}
                      className="w-7 h-7 rounded-full hover:bg-black/5 text-[#757575] flex items-center justify-center shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="flex items-start gap-3 mb-3">
                    <CategoryIcon category={item.category} size="md" selected={!item.isRead} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle size={14} className="text-[#EE4D2D] shrink-0" />
                        <h3 className="text-xs font-extrabold text-[#222222] leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#222222]/85 mt-1 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  </div>

                  {/* Utilization Strip */}
                  <div className="bg-white/90 rounded-2xl p-3 border border-[#FFE4D9] mb-3">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="text-[#757575]">
                        Spent <strong className="text-[#222222]">{formatIDR(item.spending)}</strong>{" "}
                        / {formatIDR(item.budget)}
                      </span>
                      <span className="font-extrabold text-[#EE4D2D] tabular-nums">
                        {formatPercent(item.utilization)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#FFF0EB] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#EE4D2D]"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      {!item.isRead ? (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-[#F5F6F8] text-[11px] font-semibold text-[#222222]"
                        >
                          <Check size={12} />
                          <span>Mark Read</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-[#757575] px-1">Read</span>
                      )}
                      <button
                        type="button"
                        onClick={() => openAlertModal(item)}
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-[#F5F6F8] text-[11px] font-semibold text-[#222222]"
                      >
                        Alert Modal
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleViewBudget(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-[11px] font-bold transition-colors"
                    >
                      <span>View Budget</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Notification History */}
        <section aria-label="Notification history" className="space-y-2.5">
          <div className="flex items-center gap-1.5 px-1">
            <History size={14} className="text-[#757575]" />
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#757575]">
              Notification History ({historyItems.length})
            </h2>
          </div>

          {historyItems.length === 0 ? (
            <div className="bg-white rounded-2xl p-4 border border-gray-100 text-xs text-[#757575]">
              Dismissed or resolved budget alerts during this session appear here.
            </div>
          ) : (
            historyItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-3.5 border border-gray-100 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon category={item.category} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-[#222222] truncate">{item.category}</p>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F5F6F8] text-[#757575]">
                        {item.isResolved ? "Resolved (<80%)" : "Dismissed"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#757575] truncate mt-0.5">
                      {getMonthLabel(item.month)} • Now {formatPercent(item.utilization)} (
                      {formatIDR(item.spending)} / {formatIDR(item.budget)})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleViewBudget(item)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-[11px] font-bold shrink-0"
                >
                  View Budget
                </button>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
