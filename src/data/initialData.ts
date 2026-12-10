import {
  BudgetsByMonth,
  MonthlyCategoryBudgets,
  MonthKey,
  RawTransactionSeed,
  Transaction,
} from "../types/smartspend";
import { categorizeByKeywords } from "../utils/categorizer";

export const INITIAL_ACCOUNT_BALANCE = 0;
export const DEMO_SAMPLE_ACCOUNT_BALANCE = 4_850_000;

export const AVAILABLE_MONTHS: MonthKey[] = ["2026-11", "2026-10"];

export const ZERO_CATEGORY_BUDGETS: MonthlyCategoryBudgets = {
  "Food & Beverage": 0,
  Transportation: 0,
  Shopping: 0,
  Entertainment: 0,
  Others: 0,
};

export const ZERO_BUDGETS: BudgetsByMonth = {
  "2026-11": { ...ZERO_CATEGORY_BUDGETS },
  "2026-10": { ...ZERO_CATEGORY_BUDGETS },
};

/**
 * Optional Demo Sample Budgets (only loaded if user explicitly clicks Load Demo Sample in Settings)
 */
export const SAMPLE_DEMO_BUDGETS: BudgetsByMonth = {
  "2026-11": {
    "Food & Beverage": 1_000_000,
    Transportation: 500_000,
    Shopping: 750_000,
    Entertainment: 500_000,
    Others: 500_000,
  },
  "2026-10": {
    "Food & Beverage": 1_000_000,
    Transportation: 500_000,
    Shopping: 750_000,
    Entertainment: 500_000,
    Others: 500_000,
  },
};

export const INITIAL_BUDGETS: BudgetsByMonth = ZERO_BUDGETS;

/**
 * Reconciled Transaction History:
 *
 * NOVEMBER 2026 OUTGOING EXPENSES = Rp2.450.000
 * - Food & Beverage: Rp850.000 (85% of Rp1.000.000)
 * - Transportation:  Rp350.000 (70% of Rp500.000)
 * - Shopping:        Rp600.000 (80% of Rp750.000)
 * - Entertainment:   Rp400.000 (80% of Rp500.000)
 * - Others:          Rp250.000 (50% of Rp500.000)
 *
 * OCTOBER 2026 OUTGOING EXPENSES = Rp2.100.000
 */
type Seed = [string, string, string, number, string, string, RawTransactionSeed["type"], string?];

const SEEDS: Seed[] = [
  // ==================== NOVEMBER 2026 ====================
  ["TXN-20261124-001", "Kopi Kenangan", "Iced Kopi Kenangan Mantan & Butter Croissant", 55_000, "2026-11-24", "08:45", "expense"],
  ["TXN-20261123-002", "Gojek", "GoRide Morning Commute to Campus", 45_000, "2026-11-23", "07:50", "expense"],
  ["TXN-20261122-003", "McDonald's", "PaNas Spesial Dinner Delivery", 95_000, "2026-11-22", "19:20", "expense"],
  ["TXN-20261121-004", "Shopee", "LED Desk Lamp & Boarding Room Organizer", 185_000, "2026-11-21", "20:15", "expense"],
  ["TXN-20261120-005", "Cinema XXI", "Weekend Movie Tickets & Caramel Popcorn", 155_000, "2026-11-20", "19:45", "expense"],
  ["TXN-20261120-006", "SeaBank Savings Interest", "Daily Savings Interest Credited (4.0% p.a.)", 14_500, "2026-11-20", "00:05", "income", "Savings Interest"],
  ["TXN-20261119-007", "Starbucks", "Caramel Macchiato — Group Assignment Session", 115_000, "2026-11-19", "15:10", "expense"],
  ["TXN-20261118-008", "Grab", "GrabCar Rainy Evening Return Trip", 115_000, "2026-11-18", "17:35", "expense"],
  ["TXN-20261117-009", "PLN Mobile", "Prepaid Electricity Token — Kos Room 204", 105_000, "2026-11-17", "16:10", "expense"],
  ["TXN-20261116-010", "Uniqlo", "AIRism Cotton Crew Neck Oversized T-Shirt", 245_000, "2026-11-16", "14:50", "expense"],
  ["TXN-20261115-011", "KFC", "Super Besar 2 & Mocha Float Lunch", 110_000, "2026-11-15", "13:05", "expense"],
  ["TXN-20261114-012", "Netflix", "Monthly Standard Subscription Plan", 186_000, "2026-11-14", "10:00", "expense"],
  ["TXN-20261112-013", "Pertamina", "Pertamax Fuel Refill — SPBU Dago", 110_000, "2026-11-12", "09:15", "expense"],
  ["TXN-20261111-014", "Mixue", "Boba Sundae & Fresh Squeezed Lemonade", 55_000, "2026-11-11", "16:40", "expense"],
  ["TXN-20261110-015", "Telkomsel", "Monthly Mobile Data Package 35GB", 95_000, "2026-11-10", "13:40", "expense"],
  ["TXN-20261108-016", "HokBen", "Simple Set Teriyaki & Cold Ocha", 170_000, "2026-11-08", "12:30", "expense"],
  ["TXN-20261107-017", "Tokopedia", "USB-C Fast Charger Cable & Lecture Refills", 170_000, "2026-11-07", "11:20", "expense"],
  ["TXN-20261105-018", "TransJakarta", "Transit Card Monthly Balance Top-Up", 80_000, "2026-11-05", "07:10", "expense"],
  ["TXN-20261104-019", "Klin Laundry", "Weekly Wash & Fold Boarding Laundry", 50_000, "2026-11-04", "18:05", "expense"],
  ["TXN-20261103-020", "Solaria", "Nasi Goreng Cabai Hijau & Weekly Meal Package", 250_000, "2026-11-03", "18:50", "expense"],
  ["TXN-20261102-021", "Spotify", "Premium Individual Monthly Subscription", 59_000, "2026-11-02", "09:00", "expense"],
  ["TXN-20261101-022", "Incoming BI-FAST Transfer", "Monthly Living Allowance — Parents Transfer", 3_500_000, "2026-11-01", "08:00", "income", "Incoming Transfer"],

  // ==================== OCTOBER 2026 ====================
  ["TXN-20261028-101", "Kopi Kenangan", "Morning Iced Latte & Cheese Toast", 65_000, "2026-10-28", "09:10", "expense"],
  ["TXN-20261026-102", "Gojek", "GoRide Campus Commute Rides", 90_000, "2026-10-26", "08:05", "expense"],
  ["TXN-20261025-103", "Shopee", "Boarding House Toiletries & Detergent", 160_000, "2026-10-25", "21:00", "expense"],
  ["TXN-20261024-104", "Starbucks", "Midterm Study Session Cold Brew", 120_000, "2026-10-24", "19:00", "expense"],
  ["TXN-20261022-105", "Cinema XXI", "Movie Ticket — Post-Midterm Break", 75_000, "2026-10-22", "20:00", "expense"],
  ["TXN-20261020-106", "SeaBank Savings Interest", "Daily Savings Interest Credited (4.0% p.a.)", 13_800, "2026-10-20", "00:05", "income", "Savings Interest"],
  ["TXN-20261019-107", "McDonald's", "Spicy Chicken Bites & Medium Fries", 95_000, "2026-10-19", "13:20", "expense"],
  ["TXN-20261018-108", "Grab", "GrabCar Evening Ride from Library", 125_000, "2026-10-18", "18:15", "expense"],
  ["TXN-20261017-109", "PLN Mobile", "Prepaid Electricity Token — Kos Room 204", 100_000, "2026-10-17", "16:30", "expense"],
  ["TXN-20261015-110", "Zara", "Basic Everyday Cotton Shirt", 195_000, "2026-10-15", "15:40", "expense"],
  ["TXN-20261014-111", "Solaria", "Express Bowl Ayam Mentega & Iced Tea", 190_000, "2026-10-14", "18:30", "expense"],
  ["TXN-20261014-112", "Netflix", "Monthly Standard Subscription Plan", 186_000, "2026-10-14", "10:00", "expense"],
  ["TXN-20261011-113", "Pertamina", "Pertamax Fuel Refill — SPBU Dago", 95_000, "2026-10-11", "09:30", "expense"],
  ["TXN-20261010-114", "Telkomsel", "Monthly Mobile Data Package 30GB", 85_000, "2026-10-10", "14:00", "expense"],
  ["TXN-20261009-115", "KFC", "Lunch Box Combo & Cream Soup", 110_000, "2026-10-09", "12:45", "expense"],
  ["TXN-20261006-116", "Tokopedia", "Stationery Set & Lecture Binders", 95_000, "2026-10-06", "11:10", "expense"],
  ["TXN-20261005-117", "Klin Laundry", "Weekly Wash & Fold Boarding Laundry", 45_000, "2026-10-05", "17:50", "expense"],
  ["TXN-20261004-118", "HokBen", "Bento Special 1 Evening Meal", 140_000, "2026-10-04", "16:15", "expense"],
  ["TXN-20261003-119", "TransJakarta", "Transit Card Balance Top-Up", 70_000, "2026-10-03", "07:25", "expense"],
  ["TXN-20261002-120", "Spotify", "Premium Individual Monthly Subscription", 59_000, "2026-10-02", "09:00", "expense"],
  ["TXN-20261001-121", "Incoming BI-FAST Transfer", "Monthly Living Allowance — Parents Transfer", 3_400_000, "2026-10-01", "08:00", "income", "Incoming Transfer"],
];

const RAW_TRANSACTIONS: RawTransactionSeed[] = SEEDS.map(
  ([id, merchant, description, amount, date, time, type, incomeLabel]) => ({
    id,
    merchant,
    description,
    amount,
    date,
    time,
    month: date.slice(0, 7) as MonthKey,
    type,
    ...(incomeLabel ? { incomeLabel } : {}),
  }),
);

export function buildInitialTransactions(): Transaction[] {
  return RAW_TRANSACTIONS.map((seed) => {
    const { category, matchedKeyword } =
      seed.type === "expense"
        ? categorizeByKeywords(seed.merchant, seed.description)
        : { category: "Others" as const, matchedKeyword: null };

    return {
      ...seed,
      paymentChannel:
        seed.paymentChannel ??
        (seed.type === "income"
          ? "bank"
          : seed.merchant === "PLN Mobile" || seed.merchant === "Telkomsel"
            ? "topup"
            : "qris"),
      location:
        seed.location ??
        (seed.type === "income"
          ? "SeaBank Indonesia"
          : seed.merchant === "PLN Mobile" || seed.merchant === "Telkomsel"
            ? "SeaBank Digital Top Up"
            : `${seed.merchant} Outlet / QRIS`),
      category,
      autoCategory: category,
      matchedKeyword,
      isManuallyCategorized: false,
    };
  });
}
