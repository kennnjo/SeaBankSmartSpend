import { CategoryName } from "../types/smartspend";

export const CATEGORIES: CategoryName[] = [
  "Food & Beverage",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Others",
];

export interface KeywordRule {
  category: Exclude<CategoryName, "Others">;
  keywords: string[];
}

export const KEYWORD_RULES: KeywordRule[] = [
  {
    category: "Food & Beverage",
    keywords: [
      "starbucks",
      "kopi kenangan",
      "mcdonald's",
      "mcdonalds",
      "kfc",
      "mixue",
      "hokben",
      "solaria",
      "fore coffee",
      "janji jiwa",
      "gofood",
      "grabfood",
      "kantin",
      "warung",
      "kopi",
      "nasi",
      "makan",
      "bakery",
      "resto",
    ],
  },
  {
    category: "Transportation",
    keywords: [
      "gojek",
      "grab",
      "pertamina",
      "transjakarta",
      "bluebird",
      "mrt",
      "krl",
      "commuter",
      "shell",
      "ojek",
      "parkir",
      "goride",
      "grabcar",
    ],
  },
  {
    category: "Shopping",
    keywords: [
      "shopee",
      "tokopedia",
      "uniqlo",
      "zara",
      "indomaret",
      "alfamart",
      "sociolla",
      "miniso",
      "gramedia",
      "ikea",
    ],
  },
  {
    category: "Entertainment",
    keywords: [
      "netflix",
      "spotify",
      "cinema xxi",
      "cgv",
      "youtube premium",
      "disney+",
      "steam",
      "vidio",
      "bioskop",
      "movie ticket",
    ],
  },
];

export function categorizeByKeywords(
  merchant: string,
  description: string,
): { category: CategoryName; matchedKeyword: string | null } {
  const haystack = `${merchant} ${description}`.toLowerCase();

  for (const rule of KEYWORD_RULES) {
    for (const kw of rule.keywords) {
      if (haystack.includes(kw.toLowerCase())) {
        return { category: rule.category, matchedKeyword: kw };
      }
    }
  }

  return { category: "Others", matchedKeyword: null };
}

export function formatIDR(amount: number): string {
  const absVal = Math.round(Math.abs(amount));
  const formatted = absVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (amount < 0) {
    return `-Rp${formatted}`;
  }
  return `Rp${formatted}`;
}

export function formatTransactionAmount(amount: number, type: "expense" | "income"): string {
  const absVal = Math.round(Math.abs(amount));
  const formatted = absVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return type === "income" ? `+Rp${formatted}` : `-Rp${formatted}`;
}

export function formatSignedDiffIDR(diff: number): string {
  const absVal = Math.round(Math.abs(diff));
  const formatted = absVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (diff > 0) return `+Rp${formatted}`;
  if (diff < 0) return `-Rp${formatted}`;
  return `Rp0`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  const rounded = Math.round(value * 10) / 10;
  if (Number.isInteger(rounded)) {
    return `${rounded}%`;
  }
  return `${rounded.toFixed(1).replace(".", ",")}%`;
}

export function formatSignedPercent(value: number): string {
  if (!Number.isFinite(value) || value === 0) return "0%";
  const absFormatted = formatPercent(Math.abs(value));
  return value > 0 ? `+${absFormatted}` : `-${absFormatted}`;
}

export function parseRupiahInput(raw: string): {
  isEmpty: boolean;
  isInvalidNumber: boolean;
  value: number;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { isEmpty: true, isInvalidNumber: false, value: 0 };
  }

  const withoutPrefix = trimmed.replace(/^rp\s*/i, "").trim();
  if (!withoutPrefix || withoutPrefix === "-" || withoutPrefix === "+") {
    return { isEmpty: false, isInvalidNumber: true, value: NaN };
  }

  const isNegative = withoutPrefix.startsWith("-");
  const unsignedPart = withoutPrefix.replace(/^[+-]\s*/, "");

  // Reject letters or unexpected characters; allow digits and '.' thousand separators
  if (!/^\d+([.]\d{3})*$/.test(unsignedPart) && !/^\d+$/.test(unsignedPart)) {
    return { isEmpty: false, isInvalidNumber: true, value: NaN };
  }

  const digitsOnly = unsignedPart.replace(/\./g, "");
  const numeric = Number(digitsOnly);
  if (!Number.isFinite(numeric)) {
    return { isEmpty: false, isInvalidNumber: true, value: NaN };
  }

  return {
    isEmpty: false,
    isInvalidNumber: false,
    value: isNegative ? -numeric : numeric,
  };
}

export function formatNumberWithDots(rawDigits: string): string {
  const clean = rawDigits.replace(/\D/g, "");
  if (!clean) return "";
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${day} ${months[(month || 1) - 1]} ${year}`;
}

export function formatFullDateGroup(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${day} ${months[(month || 1) - 1]} ${year}`;
}

export function getMonthLabel(month: "2026-10" | "2026-11"): string {
  return month === "2026-11" ? "November 2026" : "October 2026";
}

export function getShortMonthLabel(month: "2026-10" | "2026-11"): string {
  return month === "2026-11" ? "Nov 2026" : "Oct 2026";
}
