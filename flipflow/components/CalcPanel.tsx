"use client";
import { calcProfit, fmt, fmtPct } from "@/lib/calc";
import type { Item } from "@/types";
import { cn } from "@/lib/utils";

interface CalcPanelProps {
  item: Partial<Item>;
}

export function CalcPanel({ item }: CalcPanelProps) {
  const { gross, fees, shippingCost, purchaseCost, profit, margin, roi } = calcProfit(item);

  const Row = ({ label, value, className }: { label: string; value: string; className?: string }) => (
    <div className="flex justify-between items-center py-1.5 border-b border-stone-100 dark:border-stone-800 last:border-0">
      <span className="text-xs text-stone-500 dark:text-stone-400">{label}</span>
      <span className={cn("font-mono text-[13px] font-medium", className)}>{value}</span>
    </div>
  );

  return (
    <div className="bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 rounded-xl p-4">
      <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-3">Live Calculator</p>
      <Row label="Gross Revenue" value={fmt(gross)} />
      <Row label="Platform Fees" value={`−${fmt(fees)}`} className="text-red-500" />
      <Row label="Shipping Cost" value={`−${fmt(shippingCost)}`} />
      <Row label="Purchase Cost" value={`−${fmt(purchaseCost)}`} />
      <div className="flex justify-between items-center pt-3 mt-1 border-t-2 border-stone-200 dark:border-stone-700">
        <span className="text-sm font-bold text-stone-700 dark:text-stone-300">Net Profit</span>
        <span className={cn(
          "font-mono text-xl font-semibold",
          profit >= 0 ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"
        )}>
          {profit >= 0 ? "+" : ""}{fmt(profit)}
        </span>
      </div>
      <div className="flex gap-4 mt-3 pt-2">
        <div className="flex-1 text-center">
          <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-0.5">Margin</p>
          <p className={cn("font-mono text-sm font-semibold", margin >= 0 ? "text-green-600 dark:text-green-400" : "text-red-500")}>
            {fmtPct(margin)}
          </p>
        </div>
        <div className="w-px bg-stone-200 dark:bg-stone-700" />
        <div className="flex-1 text-center">
          <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-0.5">ROI</p>
          <p className={cn("font-mono text-sm font-semibold", roi >= 0 ? "text-green-600 dark:text-green-400" : "text-red-500")}>
            {fmtPct(roi)}
          </p>
        </div>
      </div>
    </div>
  );
}
