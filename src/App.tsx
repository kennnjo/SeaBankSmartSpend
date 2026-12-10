import { CheckCircle2, Info, X } from "lucide-react";
import BottomNav from "./components/BottomNav";
import BudgetAlertModal from "./components/BudgetAlertModal";
import { SmartSpendProvider, useSmartSpend } from "./context/SmartSpendContext";
import BudgetDetailScreen from "./screens/BudgetDetailScreen";
import BudgetManagementScreen from "./screens/BudgetManagementScreen";
import DashboardScreen from "./screens/DashboardScreen";
import HomeScreen from "./screens/HomeScreen";
import MonthlyInsightScreen from "./screens/MonthlyInsightScreen";
import NotificationCenterScreen from "./screens/NotificationCenterScreen";
import ProfileSettingsScreen from "./screens/ProfileSettingsScreen";
import QrisScreen from "./screens/QrisScreen";
import SetEditBudgetScreen from "./screens/SetEditBudgetScreen";
import TopUpScreen from "./screens/TopUpScreen";
import TransactionDetailScreen from "./screens/TransactionDetailScreen";
import TransactionHistoryScreen from "./screens/TransactionHistoryScreen";
import TransferScreen from "./screens/TransferScreen";

function SmartSpendShell() {
  const { currentNav, toast, dismissToast } = useSmartSpend();

  const renderScreen = () => {
    switch (currentNav.screen) {
      case "home":
        return <HomeScreen />;
      case "dashboard":
        return <DashboardScreen />;
      case "transactions":
        return <TransactionHistoryScreen />;
      case "transaction-detail":
        return <TransactionDetailScreen />;
      case "budget":
        return <BudgetManagementScreen />;
      case "budget-form":
        return <SetEditBudgetScreen />;
      case "budget-detail":
        return <BudgetDetailScreen />;
      case "notifications":
        return <NotificationCenterScreen />;
      case "insights":
        return <MonthlyInsightScreen />;
      case "profile-settings":
        return <ProfileSettingsScreen />;
      case "transfer":
        return <TransferScreen />;
      case "topup":
        return <TopUpScreen />;
      case "qris":
        return <QrisScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#E9ECEF] flex items-center justify-center sm:py-4">
      <div className="relative w-full sm:w-[393px] h-dvh sm:h-[852px] sm:max-h-[95dvh] bg-[#F5F6F8] sm:rounded-[40px] sm:border sm:border-gray-200/80 sm:shadow-[0_12px_40px_rgba(0,0,0,0.12)] flex flex-col overflow-hidden">
        {/* Floating Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[388px] bg-[#222222] text-white px-3.5 py-2.5 rounded-2xl shadow-lg flex items-center justify-between gap-2.5 text-xs font-medium"
          >
            <div className="flex items-center gap-2 min-w-0">
              {toast.tone === "success" ? (
                <CheckCircle2 size={16} className="text-[#00B14F] shrink-0" />
              ) : (
                <Info size={16} className="text-[#FF7043] shrink-0" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss message"
              className="text-white/70 hover:text-white shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <main id="smartspend-scroll-main" className="flex-1 overflow-y-auto no-scrollbar">
          {renderScreen()}
        </main>

        <BottomNav />
        <BudgetAlertModal />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SmartSpendProvider>
      <SmartSpendShell />
    </SmartSpendProvider>
  );
}
