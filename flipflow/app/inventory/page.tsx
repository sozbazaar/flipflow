"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { calcProfit, fmt, daysSince } from "@/lib/calc";
import { exportItemsCSV, parseCSV } from "@/lib/csv";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { toast } from "@/components/Toaster";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { Plus, Search, Download, Upload } from "lucide-react";
import type { Item, ItemStatus } from "@/types";

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "all" },
  { label: "Listed", value: "LISTED" },
  { label: "Sold", value: "SOLD" },
  { label: "Archived", value: "ARCHIVED" },
];

export default function InventoryPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const importRef = useRef<HTMLInputElement>(null);

  const allItems = useLiveQuery(() => db.items.orderBy("createdAt").reverse().toArray(), []) ?? [];

  const platforms = [...new Set(allItems.map((i) => i.platform).filter(Boolean))];

  const filtered = allItems.filter((item) => {
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    const matchPlatform = platformFilter === "all" || item.platform === platformFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.sku?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q);
    return matchStatus && matchPlatform && matchSearch;
  });

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const parsed = parseCSV(ev.target?.result as string);
      let imported = 0;
      for (const item of parsed) {
        if (!item.id || !item.title) continue;
        await db.items.put(item as Item);
        imported++;
      }
      toast(`✅ Imported ${imported} items`);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const markSold = async (item: Item) => {
    await db.items.update(item.id, {
      status: "SOLD",
      soldAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    toast("💰 Marked as sold!");
  };

  const archive = async (item: Item) => {
    await db.items.update(item.id, {
      status: "ARCHIVED",
      updatedAt: new Date().toISOString(),
    });
    toast("📦 Archived");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-extrabold tracking-tight">Inventory</h1>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => exportItemsCSV(allItems)} className="p-2" title="Export CSV">
            <Download size={15} />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => importRef.current?.click()} className="p-2" title="Import CSV">
            <Upload size={15} />
          </Button>
          <input ref={importRef} type="file" accept=".csv" className="hidden" onChange={handleImport} />
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
        <input
          type="search"
          placeholder="Search items, SKUs, categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-colors"
        />
      </div>

      {/* Status filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-3 scrollbar-hide">
        {STATUS_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setStatusFilter(value)}
            className={cn(
              "flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all",
              statusFilter === value
                ? "bg-brand text-white border-brand"
                : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400"
            )}
          >
            {label}
          </button>
        ))}
        {platforms.length > 1 && (
          <>
            <div className="w-px bg-stone-200 dark:bg-stone-700 flex-shrink-0 mx-1" />
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => setPlatformFilter(platformFilter === p ? "all" : p)}
                className={cn(
                  "flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all capitalize",
                  platformFilter === p
                    ? "bg-brand text-white border-brand"
                    : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400"
                )}
              >
                {p}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Count */}
      <p className="text-xs text-stone-400 font-mono mb-3">{filtered.length} items</p>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📦</p>
          <p className="font-semibold text-stone-500">No items found</p>
          <p className="text-sm text-stone-400 mt-1">
            {allItems.length === 0 ? "Tap + to add your first flip" : "Try adjusting your filters"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => {
            const { profit } = calcProfit(item);
            const showProfit = item.status === "SOLD";
            return (
              <Card
                key={item.id}
                className="p-3.5 cursor-pointer hover:border-brand transition-colors active:scale-[0.99]"
                onClick={() => router.push(`/inventory/${item.id}`)}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-sm leading-snug flex-1">{item.title}</p>
                  <StatusBadge status={item.status} />
                </div>
                <div className="flex items-center gap-2 text-xs text-stone-400 mb-2 flex-wrap">
                  {item.platform && <span className="capitalize">{item.platform}</span>}
                  {item.category && <span>· {item.category}</span>}
                  {item.purchaseDate && <span>· {item.purchaseDate}</span>}
                  {item.status === "LISTED" && item.purchaseDate && (
                    <span className="text-stone-400">· {daysSince(item.purchaseDate)}d listed</span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 font-mono text-xs text-stone-500">
                    <span>Cost {fmt(item.purchaseCost || 0)}</span>
                    {(item.listedPrice || item.soldPrice) && (
                      <span>→ {fmt((item.soldPrice || item.listedPrice) ?? 0)}</span>
                    )}
                  </div>
                  {showProfit && (
                    <span className={cn(
                      "font-mono text-sm font-semibold",
                      profit >= 0 ? "text-green-600 dark:text-green-400" : "text-red-500"
                    )}>
                      {profit >= 0 ? "+" : ""}{fmt(profit)}
                    </span>
                  )}
                </div>
                {/* Quick actions */}
                <div
                  className="flex gap-2 mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  {item.status === "LISTED" && (
                    <Button variant="secondary" size="sm" onClick={() => markSold(item)}>
                      💰 Mark Sold
                    </Button>
                  )}
                  {item.status !== "ARCHIVED" && (
                    <Button variant="ghost" size="sm" onClick={() => archive(item)}>
                      Archive
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push(`/inventory/${item.id}`)}
                    className="ml-auto"
                  >
                    Edit →
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => router.push("/inventory/new")}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-brand text-white flex items-center justify-center shadow-lg shadow-brand/30 hover:bg-brand-hover active:scale-95 transition-all z-40"
        aria-label="Add item"
      >
        <Plus size={26} />
      </button>
    </div>
  );
}
