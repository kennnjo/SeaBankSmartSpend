import { BarChart3, Home, PieChart, ReceiptText } from "lucide-react";
import { useSmartSpend } from "../context/SmartSpendContext";
import { ScreenId } from "../types/smartspend";

export default function BottomNav() {
  const { currentNav, navigateTo } = useSmartSpend();

  const getActiveTab = (screen: ScreenId): "home" | "transactions" | "budget" | "insights" => {
    switch (screen) {
      case "transactions":
      case "transaction-detail":
        return "transactions";
      case "budget":
      case "budget-form":
      case "budget-detail":
        return "budget";
      case "insights":
        return "insights";
      case "home":
      case "dashboard":
      case "notifications":
      default:
        return "home";
    }
  };

  const activeTab = getActiveTab(currentNav.screen);

  const navItems: {
    id: "home" | "transactions" | "budget" | "insights";
    label: string;
    icon: typeof Home;
  }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "transactions", label: "Transactions", icon: ReceiptText },
    { id: "budget", label: "Budget", icon: PieChart },
    { id: "insights", label: "Insights", icon: BarChart3 },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="shrink-0 w-full bg-white border-t border-gray-200/80 z-30 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo({ screen: item.id }, { resetStack: item.id === "home" })}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? "text-[#EE4D2D]" : "text-[#757575] hover:text-[#222222]"
              }`}
            >
              {isActive && (
                <span className="absolute top-0 inset-x-5 h-0.5 rounded-b-full bg-[#EE4D2D]" />
              )}
              <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
              <span
                className={`text-[11px] leading-none ${isActive ? "font-semibold" : "font-medium"}`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
