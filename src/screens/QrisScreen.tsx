import React, { useState } from "react";
import { AlertCircle, ArrowLeft, MapPin, PlusCircle, QrCode, Sparkles, Store } from "lucide-react";
import CategoryIcon from "../components/CategoryIcon";
import { useSmartSpend } from "../context/SmartSpendContext";
import {
  categorizeByKeywords,
  formatDisplayDate,
  formatIDR,
  formatNumberWithDots,
  formatTransactionAmount,
  parseRupiahInput,
} from "../utils/categorizer";

const QRIS_MERCHANT_PRESETS = [
  {
    merchant: "Kopi Kenangan",
    location: "Jatinangor Town Square",
    item: "Iced Kopi Kenangan Mantan",
    amount: 35_000,
  },
  {
    merchant: "TransJakarta",
    location: "Halte Dukuh Atas",
    item: "QRIS Transit Ticket",
    amount: 20_000,
  },
  {
    merchant: "Uniqlo",
    location: "23 Paskal Mall Bandung",
    item: "AIRism Crew Neck T-Shirt",
    amount: 199_000,
  },
  {
    merchant: "Cinema XXI",
    location: "Ciwalk XXI Bandung",
    item: "Movie Ticket & Popcorn",
    amount: 75_000,
  },
];

export default function QrisScreen() {
  const {
    accountBalance,
    transactions,
    selectedMonth,
    addTransaction,
    navigateTo,
    goBack,
    showToast,
  } = useSmartSpend();

  const [merchantName, setMerchantName] = useState("");
  const [location, setLocation] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [rawAmount, setRawAmount] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const autoDetected = categorizeByKeywords(merchantName, itemDescription);

  const qrisHistory = transactions
    .filter((tx) => tx.month === selectedMonth && tx.paymentChannel === "qris")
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantName.trim()) {
      setErrorMsg("Please scan/select a QRIS merchant or enter the merchant name.");
      return;
    }
    const parsed = parseRupiahInput(rawAmount);
    if (parsed.isEmpty || parsed.isInvalidNumber || parsed.value <= 0) {
      setErrorMsg("Please enter a valid positive QRIS payment amount in Rupiah.");
      return;
    }
    if (parsed.value > accountBalance) {
      setErrorMsg(
        `Insufficient SeaBank balance (${formatIDR(accountBalance)}). Add balance first before paying with QRIS.`,
      );
      return;
    }

    const cleanLocation = location.trim() || `${merchantName.trim()} QRIS Merchant`;
    const cleanDesc = itemDescription.trim() || `QRIS Payment at ${merchantName.trim()}`;

    const created = addTransaction({
      merchant: merchantName.trim(),
      description: cleanDesc,
      amount: parsed.value,
      type: "expense",
      paymentChannel: "qris",
      location: cleanLocation,
    });

    showToast(
      `Paid ${formatIDR(parsed.value)} at ${created.merchant} (${created.category}).`,
      "success",
    );
    setMerchantName("");
    setLocation("");
    setItemDescription("");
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
          <h1 className="text-base font-extrabold text-[#222222]">QRIS Payment</h1>
          <p className="text-[11px] text-[#757575]">Scan &amp; pay at Indonesian QRIS merchants</p>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Balance Strip */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#FFE4D9] flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] text-[#757575]">Available SeaBank Balance</p>
            <p className="text-base font-extrabold text-[#222222] tabular-nums">
              {formatIDR(accountBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo({ screen: "topup", topUpTab: "deposit" })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#EE4D2D] text-xs font-bold transition-colors"
          >
            <PlusCircle size={14} />
            <span>Add Balance</span>
          </button>
        </div>

        {/* Simulated QRIS Scanner & Quick Merchant Presets */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <div className="rounded-2xl bg-gradient-to-br from-[#222222] to-[#3A3A3A] p-4 text-white flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EE4D2D] flex items-center justify-center shrink-0">
                <QrCode size={22} />
              </div>
              <div>
                <p className="text-xs font-extrabold">QRIS Simulated Scanner</p>
                <p className="text-[11px] text-white/75">
                  Pick a merchant QR below or enter merchant details manually
                </p>
              </div>
            </div>
          </div>

          <p className="text-[11px] font-bold text-[#757575] mb-2">Quick Scan Sample Merchants:</p>
          <div className="grid grid-cols-2 gap-2">
            {QRIS_MERCHANT_PRESETS.map((preset) => (
              <button
                key={preset.merchant}
                type="button"
                onClick={() => {
                  setMerchantName(preset.merchant);
                  setLocation(preset.location);
                  setItemDescription(preset.item);
                  setRawAmount(formatNumberWithDots(String(preset.amount)));
                  setErrorMsg(null);
                }}
                className="p-2.5 rounded-2xl bg-[#F5F6F8]/80 hover:bg-[#FFF0EB] border border-transparent hover:border-[#FFD5C4] text-left transition-colors"
              >
                <p className="text-xs font-bold text-[#222222] truncate">{preset.merchant}</p>
                <p className="text-[10px] text-[#757575] truncate">{preset.location}</p>
                <p className="text-[11px] font-bold text-[#EE4D2D] tabular-nums mt-0.5">
                  {formatIDR(preset.amount)}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* QRIS Payment Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#222222]">QRIS Merchant Payment Details</h2>
            {(merchantName.trim() || itemDescription.trim()) && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF0EB] text-[#EE4D2D] text-[10px] font-bold">
                <Sparkles size={11} />
                <span>Auto: {autoDetected.category}</span>
              </span>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              Merchant Name
            </label>
            <div className="relative">
              <Store
                size={14}
                className="text-[#757575] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={merchantName}
                onChange={(e) => {
                  setErrorMsg(null);
                  setMerchantName(e.target.value);
                }}
                placeholder="e.g. Kopi Kenangan, Uniqlo, Cinema XXI"
                className="w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs font-semibold text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              Where / Outlet Location
            </label>
            <div className="relative">
              <MapPin
                size={14}
                className="text-[#757575] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Jatinangor Campus, Mall PVJ Bandung"
                className="w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              What Was Purchased (Description)
            </label>
            <input
              type="text"
              value={itemDescription}
              onChange={(e) => setItemDescription(e.target.value)}
              placeholder="e.g. Iced Latte, Movie Ticket, Bus Fare"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              Payment Amount (IDR)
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
            <QrCode size={15} />
            <span>Pay Merchant with QRIS</span>
          </button>
        </form>

        {/* QRIS-Only Transaction History */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Recent QRIS Payments</h2>
              <p className="text-[11px] text-[#757575]">Merchant QRIS transactions</p>
            </div>
            <span className="text-[11px] font-bold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-0.5 rounded-full">
              {qrisHistory.length}
            </span>
          </div>

          {qrisHistory.length === 0 ? (
            <div className="py-6 text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center mx-auto mb-2">
                <QrCode size={20} />
              </div>
              <p className="text-xs font-bold text-[#222222]">No QRIS payments yet</p>
              <p className="text-[11px] text-[#757575] mt-0.5">
                Payments made via QRIS will be auto-categorized and listed here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {qrisHistory.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigateTo({ screen: "transaction-detail", transactionId: tx.id })}
                  className="w-full py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/70 rounded-xl px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={tx.category} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#222222] truncate">{tx.merchant}</p>
                      <p className="text-[11px] text-[#757575] truncate">{tx.description}</p>
                      <p className="text-[10px] text-[#757575] mt-0.5">
                        {formatDisplayDate(tx.date)} • {tx.location}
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
