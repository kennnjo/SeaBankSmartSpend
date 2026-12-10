import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Database,
  FileText,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Tag,
  User,
} from "lucide-react";
import { useSmartSpend } from "../context/SmartSpendContext";

export default function ProfileSettingsScreen() {
  const {
    balanceVisible,
    toggleBalanceVisible,
    unreadNotificationCount,
    navigateTo,
    goBack,
    resetDemoData,
    loadSampleDemoData,
  } = useSmartSpend();

  return (
    <div className="pb-6">
      {/* Header */}
      <header className="bg-white px-4 pt-4 pb-3.5 border-b border-gray-100 sticky top-0 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack("home")}
          aria-label="Back to Home"
          className="w-9 h-9 rounded-full bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[#222222] flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-[#222222]">Profile & Settings</h1>
          <p className="text-[11px] text-[#757575]">SeaBank SmartSpend Account</p>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Profile Card */}
        <section
          className="rounded-3xl p-4 text-white shadow-sm flex items-center gap-3.5"
          style={{
            background: "linear-gradient(135deg, #E64A19 0%, #FF7043 100%)",
          }}
        >
          <div className="w-13 h-13 rounded-2xl bg-white/20 flex items-center justify-center text-white font-extrabold text-lg shrink-0">
            DT
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-extrabold truncate">Daffa Taqiyudin</h2>
            <p className="text-xs text-white/90">SeaBank Savings • 9012 4821 0934</p>
            <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold">
              <User size={11} />
              <span>University Student • Simulated Profile</span>
            </span>
          </div>
        </section>

        {/* SmartSpend Preferences */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-1">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#757575] px-1 mb-2">
            SmartSpend Preferences
          </h3>

          <button
            type="button"
            onClick={toggleBalanceVisible}
            className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[#F5F6F8] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center shrink-0">
                <Sliders size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#222222]">Show Home Balance</p>
                <p className="text-[11px] text-[#757575]">
                  {balanceVisible ? "Balance is visible on Home" : "Balance is masked on Home"}
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                balanceVisible ? "bg-[#E8F8EE] text-[#00B14F]" : "bg-[#F5F6F8] text-[#757575]"
              }`}
            >
              {balanceVisible ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo({ screen: "notifications" })}
            className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[#F5F6F8] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center shrink-0">
                <Bell size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#222222]">Budget Alert Threshold</p>
                <p className="text-[11px] text-[#757575]">
                  Fixed at 80% utilization ({unreadNotificationCount} unread)
                </p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[#757575]" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo({ screen: "transactions" })}
            className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-[#F5F6F8] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center shrink-0">
                <Tag size={17} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#222222]">Auto-Categorization Rules</p>
                <p className="text-[11px] text-[#757575]">
                  Keyword-based merchant matching with manual edit
                </p>
              </div>
            </div>
            <ChevronRight size={16} className="text-[#757575]" />
          </button>
        </section>

        {/* Prototype Info & Reset */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#757575] px-1">
            Academic MVP Controls
          </h3>

          <div className="bg-[#F5F6F8] rounded-2xl p-3 flex items-start gap-2.5">
            <ShieldCheck size={16} className="text-[#EE4D2D] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#757575] leading-relaxed">
              <strong className="text-[#222222]">Simulated Data Only:</strong> SeaBank SmartSpend
              uses reconciled October–November 2026 sample data and does not connect to live banking
              APIs.
            </p>
          </div>

          <div className="bg-[#F5F6F8] rounded-2xl p-3 flex items-start gap-2.5">
            <FileText size={16} className="text-[#EE4D2D] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#757575] leading-relaxed">
              <strong className="text-[#222222]">Device Frame:</strong> Optimized for iPhone 16 (393
              × 852 px).
            </p>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="w-full py-3 px-4 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw size={15} />
            <span>Reset All Numbers &amp; Data to Rp0</span>
          </button>

          <button
            type="button"
            onClick={loadSampleDemoData}
            className="w-full py-2.5 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#F5F6F8] text-[#222222] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Database size={14} />
            <span>Load Sample UTS Demo Data</span>
          </button>
        </section>
      </div>
    </div>
  );
}
