import type { Item, CalcResult } from "@/types";

export function calcProfit(item: Partial<Item>): CalcResult {
  const soldPrice = Number(item.soldPrice) || 0;
  const listedPrice = Number(item.listedPrice) || 0;
  const shippingCharged = Number(item.shippingCharged) || 0;
  const shippingCost = Number(item.shippingCost) || 0;
  const purchaseCost = Number(item.purchaseCost) || 0;
  const feePercent = Number(item.feePercent) || 0;
  const feeFlat = Number(item.feeFlat) || 0;

  const gross = (soldPrice || listedPrice) + shippingCharged;
  const fees = gross * (feePercent / 100) + feeFlat;
  const profit = gross - fees - shippingCost - purchaseCost;
  const margin = gross > 0 ? profit / gross : 0;
  const roi = purchaseCost > 0 ? profit / purchaseCost : 0;

  return { gross, fees, shippingCost, purchaseCost, profit, margin, roi };
}

export function fmt(n: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function fmtPct(n: number): string {
  return (n * 100).toFixed(1) + "%";
}

export function daysSince(dateStr?: string): number {
  if (!dateStr) return 0;
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000);
}

export function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
