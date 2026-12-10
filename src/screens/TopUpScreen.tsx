import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  CheckCircle2,
  Smartphone,
  Wallet,
  Wifi,
  Zap,
} from "lucide-react";
import { useSmartSpend } from "../context/SmartSpendContext";
import {
  formatDisplayDate,
  formatIDR,
  formatNumberWithDots,
  formatTransactionAmount,
  parseRupiahInput,
} from "../utils/categorizer";

type ServiceId = "PLN Token" | "Mobile Data / Pulsa" | "ShopeePay" | "GoPay" | "OVO" | "DANA";

const TOPUP_SERVICES: {
  id: ServiceId;
  subtitle: string;
  placeholder: string;
  defaultTarget: string;
  kind: "utility" | "ewallet";
}[] = [
  {
    id: "PLN Token",
    subtitle: "Prepaid Electricity",
    placeholder: "PLN Meter / Customer ID",
    defaultTarget: "54120098321",
    kind: "utility",
  },
  {
    id: "Mobile Data / Pulsa",
    subtitle: "Telkomsel / By.U / XL",
    placeholder: "Phone Number",
    defaultTarget: "0812-3456-7890",
    kind: "utility",
  },
  {
    id: "ShopeePay",
    subtitle: "E-Wallet Balance",
    placeholder: "ShopeePay Phone Number",
    defaultTarget: "0812-3456-7890",
    kind: "ewallet",
  },
  {
    id: "GoPay",
    subtitle: "E-Wallet Balance",
    placeholder: "GoPay Phone Number",
    defaultTarget: "0812-3456-7890",
    kind: "ewallet",
  },
  {
    id: "OVO",
    subtitle: "E-Wallet Balance",
    placeholder: "OVO Phone Number",
    defaultTarget: "0812-3456-7890",
    kind: "ewallet",
  },
  {
    id: "DANA",
    subtitle: "E-Wallet Balance",
    placeholder: "DANA Phone Number",
    defaultTarget: "0812-3456-7890",
    kind: "ewallet",
  },
];

const DENOMINATIONS = [20_000, 50_000, 100_000, 200_000, 500_000];
const DEPOSIT_PRESETS = [500_000, 1_000_000, 2_500_000, 5_000_000];

export default function TopUpScreen() {
  const {
    currentNav,
    accountBalance,
    transactions,
    selectedMonth,
    addTransaction,
    navigateTo,
    goBack,
    showToast,
  } = useSmartSpend();

  const [activeTab, setActiveTab] = useState<"services" | "deposit">(
    currentNav.topUpTab ?? "services",
  );
  const [selectedService, setSelectedService] = useState<ServiceId>("PLN Token");
  const [customerNumber, setCustomerNumber] = useState("54120098321");
  const [rawAmount, setRawAmount] = useState("");
  const [depositSource, setDepositSource] = useState("BI-FAST Bank Deposit");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (currentNav.topUpTab) {
      setActiveTab(currentNav.topUpTab);
    }
  }, [currentNav.topUpTab]);

  const currentServiceMeta = TOPUP_SERVICES.find((s) => s.id === selectedService)!;

  // Strictly filter ONLY Top-Up / Token / E-Wallet / Balance Deposit transactions
  const topUpHistory = transactions
    .filter((tx) => tx.month === selectedMonth && tx.paymentChannel === "topup")
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const handleAmountChange = (val: string) => {
    setErrorMsg(null);
    const trimmed = val.trimStart();
    if (/^\d[\d.]*$/.test(trimmed)) {
      setRawAmount(formatNumberWithDots(trimmed.replace(/\./g, "")));
    } else {
      setRawAmount(trimmed);
    }
  };

  const handleServiceSelect = (svc: (typeof TOPUP_SERVICES)[number]) => {
    setSelectedService(svc.id);
    setCustomerNumber(svc.defaultTarget);
    setErrorMsg(null);
  };

  const handleServiceTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerNumber.trim()) {
      setErrorMsg(`Please enter the ${currentServiceMeta.placeholder}.`);
      return;
    }
    const parsed = parseRupiahInput(rawAmount);
    if (parsed.isEmpty || parsed.isInvalidNumber || parsed.value <= 0) {
      setErrorMsg("Please choose or enter a valid positive Rupiah top-up amount.");
      return;
    }
    if (parsed.value > accountBalance) {
      setErrorMsg(
        `Insufficient SeaBank balance (${formatIDR(accountBalance)}). Switch to "Add SeaBank Balance" to deposit funds first.`,
      );
      return;
    }

    addTransaction({
      merchant: `${selectedService} Top Up`,
      description:
        selectedService === "PLN Token"
          ? `Prepaid Electricity Token • ID ${customerNumber.trim()}`
          : selectedService === "Mobile Data / Pulsa"
            ? `Prepaid Mobile Credit / Data • ${customerNumber.trim()}`
            : `${selectedService} E-Wallet Top Up • ${customerNumber.trim()}`,
      amount: parsed.value,
      type: "expense",
      paymentChannel: "topup",
      location: `SeaBank Top Up (${customerNumber.trim()})`,
      categoryOverride: "Others",
    });

    showToast(`${selectedService} top-up of ${formatIDR(parsed.value)} succeeded.`, "success");
    setRawAmount("");
    setErrorMsg(null);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseRupiahInput(rawAmount);
    if (parsed.isEmpty || parsed.isInvalidNumber || parsed.value <= 0) {
      setErrorMsg("Please enter a valid positive deposit amount in Rupiah.");
      return;
    }

    addTransaction({
      merchant: "SeaBank Account Top Up",
      description: `Incoming Balance Deposit via ${depositSource}`,
      amount: parsed.value,
      type: "income",
      incomeLabel: "Balance Top Up",
      paymentChannel: "topup",
      location: depositSource,
    });

    showToast(`Added ${formatIDR(parsed.value)} to your SeaBank Savings balance.`, "success");
    setRawAmount("");
    setErrorMsg(null);
  };

  return (
    <div className="pb-6">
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
          <h1 className="text-base font-extrabold text-[#222222]">Top Up</h1>
          <p className="text-[11px] text-[#757575]">
            PLN Token, Data, E-Wallet &amp; SeaBank Balance
          </p>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Balance Card Strip */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#FFE4D9] flex items-center justify-between">
          <div>
            <p className="text-[11px] text-[#757575]">Current SeaBank Balance</p>
            <p className="text-base font-extrabold text-[#222222] tabular-nums">
              {formatIDR(accountBalance)}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#FFF0EB] text-[#EE4D2D] text-[11px] font-bold">
            Instant Top Up
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-gray-100">
          <button
            type="button"
            onClick={() => {
              setActiveTab("services");
              setErrorMsg(null);
              setRawAmount("");
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "services"
                ? "bg-[#EE4D2D] text-white"
                : "text-[#757575] hover:text-[#222222]"
            }`}
          >
            Token &amp; E-Wallet
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("deposit");
              setErrorMsg(null);
              setRawAmount("");
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
              activeTab === "deposit"
                ? "bg-[#00B14F] text-white"
                : "text-[#757575] hover:text-[#222222]"
            }`}
          >
            Add SeaBank Balance
          </button>
        </div>

        {activeTab === "services" ? (
          <form
            onSubmit={handleServiceTopUp}
            noValidate
            className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-3.5"
          >
            <div>
              <label className="block text-xs font-bold text-[#222222] mb-2">
                1. Choose Token, Pulsa, or E-Wallet
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TOPUP_SERVICES.map((svc) => {
                  const isSelected = selectedService === svc.id;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleServiceSelect(svc)}
                      className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-colors ${
                        isSelected
                          ? "bg-[#FFE4D9] border-[#EE4D2D]"
                          : "bg-[#F5F6F8]/80 hover:bg-[#FFF0EB] border-transparent"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white text-[#EE4D2D] flex items-center justify-center shrink-0">
                        {svc.id === "PLN Token" ? (
                          <Zap size={15} />
                        ) : svc.id === "Mobile Data / Pulsa" ? (
                          <Wifi size={15} />
                        ) : (
                          <Smartphone size={15} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#222222] truncate">{svc.id}</p>
                        <p className="text-[10px] text-[#757575] truncate">{svc.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#757575] mb-1">
                {currentServiceMeta.placeholder}
              </label>
              <input
                type="text"
                value={customerNumber}
                onChange={(e) => {
                  setErrorMsg(null);
                  setCustomerNumber(e.target.value);
                }}
                placeholder={currentServiceMeta.placeholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs font-semibold text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#757575] mb-1">
                Top-Up Nominal (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-[#222222]">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={rawAmount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="0"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-sm font-extrabold text-[#222222] tabular-nums border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {DENOMINATIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setRawAmount(formatNumberWithDots(String(amt)));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#F5F6F8] hover:bg-[#FFF0EB] text-[11px] font-semibold text-[#222222] hover:text-[#EE4D2D] border border-gray-200/70 tabular-nums"
                  >
                    {formatIDR(amt)}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 text-xs font-medium text-[#DC2626] bg-[#FEE2E2]/60 p-2.5 rounded-xl"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#EE4D2D] hover:bg-[#FF5722] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Wallet size={14} />
              <span>Pay {selectedService} Top Up</span>
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleDepositSubmit}
            noValidate
            className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-3.5"
          >
            <div>
              <h2 className="text-xs font-bold text-[#222222]">Deposit Funds to SeaBank Savings</h2>
              <p className="text-[11px] text-[#757575] mt-0.5">
                Simulate incoming allowance or bank deposit to increase your SeaBank balance.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#757575] mb-1">
                Funding Source
              </label>
              <select
                value={depositSource}
                onChange={(e) => setDepositSource(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs font-semibold text-[#222222] border border-gray-200 focus:border-[#00B14F] focus:bg-white focus:outline-none"
              >
                <option value="BI-FAST Bank Deposit">BI-FAST Bank Deposit</option>
                <option value="Monthly Allowance Transfer">Monthly Allowance Transfer</option>
                <option value="Indomaret / Alfamart Cash In">Indomaret / Alfamart Cash In</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#757575] mb-1">
                Deposit Amount (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-[#222222]">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={rawAmount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="0"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-sm font-extrabold text-[#222222] tabular-nums border border-gray-200 focus:border-[#00B14F] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {DEPOSIT_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setRawAmount(formatNumberWithDots(String(amt)));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#E8F8EE] hover:bg-[#00B14F] text-[11px] font-semibold text-[#2E7D32] hover:text-white transition-colors tabular-nums"
                  >
                    +{formatIDR(amt)}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 text-xs font-medium text-[#DC2626] bg-[#FEE2E2]/60 p-2.5 rounded-xl"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#00B14F] hover:bg-[#2E7D32] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <CheckCircle2 size={15} />
              <span>Confirm Balance Top Up</span>
            </button>
          </form>
        )}

        {/* Top-Up-Only Transaction History */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Recent Top-Up History</h2>
              <p className="text-[11px] text-[#757575]">
                Only token, data, e-wallet &amp; balance top-ups
              </p>
            </div>
            <span className="text-[11px] font-bold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-0.5 rounded-full">
              {topUpHistory.length}
            </span>
          </div>

          {topUpHistory.length === 0 ? (
            <div className="py-6 text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center mx-auto mb-2">
                <Zap size={20} />
              </div>
              <p className="text-xs font-bold text-[#222222]">No top-up transactions yet</p>
              <p className="text-[11px] text-[#757575] mt-0.5">
                PLN electricity tokens, e-wallet reloads, and balance deposits will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {topUpHistory.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigateTo({ screen: "transaction-detail", transactionId: tx.id })}
                  className="w-full py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/70 rounded-xl px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === "income"
                          ? "bg-[#E8F8EE] text-[#00B14F]"
                          : "bg-[#FFF0EB] text-[#EE4D2D]"
                      }`}
                    >
                      {tx.type === "income" ? <ArrowDownLeft size={18} /> : <Zap size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#222222] truncate">{tx.merchant}</p>
                      <p className="text-[11px] text-[#757575] truncate">{tx.description}</p>
                      <p className="text-[10px] text-[#757575] mt-0.5">
                        {formatDisplayDate(tx.date)} • {tx.location}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-extrabold tabular-nums shrink-0 ${
                      tx.type === "income" ? "text-[#00B14F]" : "text-[#222222]"
                    }`}
                  >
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
