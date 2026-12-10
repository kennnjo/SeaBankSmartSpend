import {
  ArrowDownLeft,
  Car,
  Film,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  Utensils,
} from "lucide-react";
import { CategoryName, TransactionType } from "../types/smartspend";

export const CATEGORY_CHART_COLORS: Record<CategoryName, string> = {
  "Food & Beverage": "#EE4D2D",
  Shopping: "#FF7043",
  Entertainment: "#F59E0B",
  Transportation: "#0284C7",
  Others: "#64748B",
};

interface CategoryIconProps {
  category: CategoryName;
  type?: TransactionType;
  isSavingsInterest?: boolean;
  size?: "sm" | "md" | "lg";
  selected?: boolean;
}

export default function CategoryIcon({
  category,
  type = "expense",
  isSavingsInterest = false,
  size = "md",
  selected = false,
}: CategoryIconProps) {
  const boxClasses =
    size === "sm"
      ? "w-9 h-9 rounded-xl"
      : size === "lg"
        ? "w-14 h-14 rounded-2xl"
        : "w-11 h-11 rounded-xl";

  const iconSize = size === "sm" ? 17 : size === "lg" ? 26 : 20;

  if (type === "income") {
    return (
      <div
        className={`${boxClasses} flex items-center justify-center shrink-0 bg-[#E8F8EE] text-[#00B14F]`}
      >
        {isSavingsInterest ? <Sparkles size={iconSize} /> : <ArrowDownLeft size={iconSize} />}
      </div>
    );
  }

  const bgClass = selected ? "bg-[#FFE4D9]" : "bg-[#FFF0EB]";

  const renderIcon = () => {
    switch (category) {
      case "Food & Beverage":
        return <Utensils size={iconSize} />;
      case "Transportation":
        return <Car size={iconSize} />;
      case "Shopping":
        return <ShoppingBag size={iconSize} />;
      case "Entertainment":
        return <Film size={iconSize} />;
      case "Others":
      default:
        return <LayoutGrid size={iconSize} />;
    }
  };

  return (
    <div
      className={`${boxClasses} ${bgClass} text-[#EE4D2D] flex items-center justify-center shrink-0 transition-colors`}
    >
      {renderIcon()}
    </div>
  );
}
