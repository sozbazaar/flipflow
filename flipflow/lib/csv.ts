import type { Item } from "@/types";

const HEADERS: (keyof Item)[] = [
  "id", "title", "category", "platform", "sku",
  "purchaseDate", "purchaseCost", "status",
  "listedPrice", "soldPrice", "shippingCharged", "shippingCost",
  "feePercent", "feeFlat", "notes",
  "createdAt", "updatedAt", "soldAt",
];

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  return s.includes(",") || s.includes('"') || s.includes("\n")
    ? `"${s.replace(/"/g, '""')}"`
    : s;
}

export function exportItemsCSV(items: Item[]): void {
  const rows = [
    HEADERS.join(","),
    ...items.map((item) => HEADERS.map((h) => escapeCsv(item[h])).join(",")),
  ].join("\n");

  const blob = new Blob([rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `flipflow-export-${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseCSV(text: string): Partial<Item>[] {
  const lines = text.split("\n").filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim()) as (keyof Item)[];
  return lines.slice(1).map((line) => {
    const vals = line.split(",");
    const item: Partial<Item> = {};
    headers.forEach((h, i) => {
      const v = (vals[i] ?? "").trim().replace(/^"|"$/g, "");
      if (v) (item as Record<string, unknown>)[h] = v;
    });
    return item;
  });
}
