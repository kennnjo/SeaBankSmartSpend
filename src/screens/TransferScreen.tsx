import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  PlusCircle,
  Send,
  UserCheck,
  Users,
} from "lucide-react";
import { useSmartSpend } from "../context/SmartSpendContext";
import {
  formatDisplayDate,
  formatIDR,
  formatNumberWithDots,
  formatTransactionAmount,
  parseRupiahInput,
} from "../utils/categorizer";

const SAVED_RECIPIENTS = [
  { name: "Kenneth Jonathan", bank: "SeaBank", accountNo: "9018 3312 0041" },
  { name: "Anggito Alif", bank: "BCA", accountNo: "7720 4918 22" },
  { name: "Wildan Yusuf", bank: "Mandiri", accountNo: "1310 0294 8810" },
  { name: "Ibu Kos Dago", bank: "BRI", accountNo: "0021 0192 4412" },
];

const BANKS = ["SeaBank", "BCA", "Mandiri", "BNI", "BRI", "Bank Jago"];
const QUICK_AMOUNTS = [50_000, 100_000, 250_000, 500_000];

export default function TransferScreen() {
  const {
    accountBalance,
    transactions,
    selectedMonth,
    addTransaction,
    navigateTo,
    goBack,
    showToast,
  } = useSmartSpend();

  const [recipientName, setRecipientName] = useState("");
  const [bankName, setBankName] = useState("SeaBank");
  const [accountNumber, setAccountNumber] = useState("");
  const [rawAmount, setRawAmount] = useState("");
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Strictly filter ONLY person-to-person Transfer transactions
  const transferHistory = transactions
    .filter((tx) => tx.month === selectedMonth && tx.paymentChannel === "transfer")
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const handleSelectContact = (person: (typeof SAVED_RECIPIENTS)[number]) => {
    setRecipientName(person.name);
    setBankName(person.bank);
    setAccountNumber(person.accountNo);
    setErrorMsg(null);
  };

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
    if (!recipientName.trim()) {
      setErrorMsg("Please select a contact or enter the recipient's name.");
      return;
    }
    if (!accountNumber.trim()) {
      setErrorMsg("Please enter the destination bank account number.");
      return;
    }
    const parsed = parseRupiahInput(rawAmount);
    if (parsed.isEmpty || parsed.isInvalidNumber || parsed.value <= 0) {
      setErrorMsg("Please enter a valid positive transfer amount in Rupiah.");
      return;
    }
    if (parsed.value > accountBalance) {
      setErrorMsg(
        `Insufficient SeaBank balance (${formatIDR(accountBalance)}). Please top up your balance first.`,
      );
      return;
    }

    const cleanNote = note.trim() || "Personal Bank Transfer (BI-FAST)";
    addTransaction({
      merchant: `Transfer to ${recipientName.trim()}`,
      description: `${cleanNote} • ${bankName}`,
      amount: parsed.value,
      type: "expense",
      paymentChannel: "transfer",
      location: `${bankName} (${accountNumber.trim()})`,
      categoryOverride: "Others",
    });

    showToast(
      `Transferred ${formatIDR(parsed.value)} to ${recipientName.trim()} (${bankName}).`,
      "success",
    );
    setRawAmount("");
    setNote("");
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
          <h1 className="text-base font-extrabold text-[#222222]">Transfer to People</h1>
          <p className="text-[11px] text-[#757575]">Free BI-FAST &amp; SeaBank Personal Transfer</p>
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

        {/* Saved People Contacts */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <div className="flex items-center gap-1.5 mb-2.5">
            <Users size={15} className="text-[#EE4D2D]" />
            <h2 className="text-xs font-bold text-[#222222]">Saved Recipients</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SAVED_RECIPIENTS.map((person) => {
              const isSelected =
                recipientName === person.name && accountNumber === person.accountNo;
              return (
                <button
                  key={person.accountNo}
                  type="button"
                  onClick={() => handleSelectContact(person)}
                  className={`p-2.5 rounded-2xl border text-left transition-colors flex items-center gap-2.5 ${
                    isSelected
                      ? "bg-[#FFE4D9] border-[#EE4D2D]"
                      : "bg-[#F5F6F8]/80 hover:bg-[#FFF0EB] border-transparent"
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-white text-[#EE4D2D] flex items-center justify-center shrink-0">
                    <UserCheck size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#222222] truncate">{person.name}</p>
                    <p className="text-[10px] text-[#757575] truncate">{person.bank}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Transfer Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100 space-y-3"
        >
          <h2 className="text-xs font-bold text-[#222222]">Recipient &amp; Transfer Details</h2>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#757575] mb-1">
                Destination Bank
              </label>
              <div className="relative">
                <Building2
                  size={14}
                  className="text-[#EE4D2D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#F5F6F8] text-xs font-semibold text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
                >
                  {BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#757575] mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => {
                  setErrorMsg(null);
                  setAccountNumber(e.target.value);
                }}
                placeholder="e.g. 9018 3312"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6F8] text-xs font-semibold text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              Recipient Name
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => {
                setErrorMsg(null);
                setRecipientName(e.target.value);
              }}
              placeholder="Full name of recipient"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs font-semibold text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              Transfer Amount (IDR)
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
              {QUICK_AMOUNTS.map((amt) => (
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

          <div>
            <label className="block text-[11px] font-semibold text-[#757575] mb-1">
              Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Monthly boarding rent, split bill, allowance"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F8] text-xs text-[#222222] border border-gray-200 focus:border-[#EE4D2D] focus:bg-white focus:outline-none"
            />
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
            <Send size={14} />
            <span>Send Money Now</span>
          </button>
        </form>

        {/* Transfer-Only Transaction History */}
        <section className="bg-white rounded-3xl p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#222222]">Recent People Transfers</h2>
              <p className="text-[11px] text-[#757575]">Only personal bank transfers appear here</p>
            </div>
            <span className="text-[11px] font-bold text-[#EE4D2D] bg-[#FFF0EB] px-2.5 py-0.5 rounded-full">
              {transferHistory.length}
            </span>
          </div>

          {transferHistory.length === 0 ? (
            <div className="py-6 text-center">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center mx-auto mb-2">
                <ArrowUpRight size={20} />
              </div>
              <p className="text-xs font-bold text-[#222222]">No transfers yet</p>
              <p className="text-[11px] text-[#757575] mt-0.5">
                Money you send to friends, family, or bank accounts will show up here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transferHistory.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => navigateTo({ screen: "transaction-detail", transactionId: tx.id })}
                  className="w-full py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F6F8]/70 rounded-xl px-1.5 -mx-1.5 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF0EB] text-[#EE4D2D] flex items-center justify-center shrink-0">
                      <ArrowUpRight size={18} />
                    </div>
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
