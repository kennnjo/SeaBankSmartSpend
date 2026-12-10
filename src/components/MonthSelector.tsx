import { Calendar, ChevronDown } from "lucide-react";
import { AVAILABLE_MONTHS } from "../data/initialData";
import { MonthKey } from "../types/smartspend";
import { getMonthLabel } from "../utils/categorizer";

interface MonthSelectorProps {
  value: MonthKey;
  onChange: (month: MonthKey) => void;
  compact?: boolean;
}

export default function MonthSelector({ value, onChange, compact = false }: MonthSelectorProps) {
  return (
    <div className="relative inline-flex items-center">
      <Calendar
        size={compact ? 14 : 15}
        className="text-[#EE4D2D] absolute left-3 pointer-events-none"
      />
      <select
        aria-label="Select month"
        value={value}
        onChange={(e) => onChange(e.target.value as MonthKey)}
        className={`appearance-none bg-[#FFF0EB] hover:bg-[#FFE4D9] text-[#222222] font-semibold rounded-full border border-[#FFD5C4] transition-colors focus:outline-none focus:ring-2 focus:ring-[#EE4D2D]/30 cursor-pointer ${
          compact ? "pl-8 pr-7 py-1.5 text-xs" : "pl-8 pr-8 py-1.5 text-xs sm:text-sm"
        }`}
      >
        {AVAILABLE_MONTHS.map((m) => (
          <option key={m} value={m}>
            {getMonthLabel(m)}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="text-[#EE4D2D] absolute right-2.5 pointer-events-none" />
    </div>
  );
}
