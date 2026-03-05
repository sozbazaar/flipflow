"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { calcProfit, fmt, fmtPct, daysSince } from "@/lib/calc";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { useTheme } from "next-themes";

function MetricCard({ label, value, sub, positive }: { label: string; value: string; sub?: string; positive?: boolean }) {
  return (
    <Card className="p-4">
      <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 dark:text-stone-500 mb-2">{label}</p>
      <p className={cn(
        "font-mono text-[22px] font-medium leading-none",
        positive === true ? "text-green-600 dark:text-green-400" :
        positive === false ? "text-red-500 dark:text-red-400" :
        "text-stone-900 dark:text-stone-100"
      )}>
        {value}
      </p>
      {sub && <p className="text-[11px] text-stone-400 mt-1 font-mono">{sub}</p>}
    </Card>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value as number;
  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-2 shadow-lg">
      <p className="text-xs text-stone-500 mb-0.5">{label}</p>
      <p className={cn("font-mono text-sm font-semibold", val >= 0 ? "text-green-600" : "text-red-500")}>
        {val >= 0 ? "+" : ""}{fmt(val)}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const items = useLiveQuery(() => db.items.toArray(), []) ?? [];

  const now = Date.now();
  const d30 = now - 30 * 86_400_000;

  const sold30 = items.filter(
    (i) => i.status === "SOLD" && i.soldAt && new Date(i.soldAt).getTime() > d30
  );
  const profit30 = sold30.reduce((s, i) => s + calcProfit(i).profit, 0);
  const revenue30 = sold30.reduce((s, i) => s + calcProfit(i).gross, 0);
  const cost30 = sold30.reduce((s, i) => s + (i.purchaseCost || 0), 0);
  const roi30 = cost30 > 0 ? profit30 / cost30 : 0;

  const active = items.filter((i) => i.status === "LISTED");
  const invValue = active.reduce((s, i) => s + (i.purchaseCost || 0), 0);

  const soldWithDates = items.filter(
    (i) => i.status === "SOLD" && i.purchaseDate && i.soldAt
  );
  const avgDays =
    soldWithDates.length > 0
      ? soldWithDates.reduce((s, i) => {
          const purchase = new Date(i.purchaseDate).getTime();
          const sold = new Date(i.soldAt!).getTime();
          return s + Math.max(0, (sold - purchase) / 86_400_000);
        }, 0) / soldWithDates.length
      : null;

  // 6-month chart
  const months = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    d.setMonth(d.getMonth() - (5 - idx));
    const end = new Date(d);
    end.setMonth(end.getMonth() + 1);
    const label = d.toLocaleString("default", { month: "short" });
    const mSold = items.filter(
      (i) =>
        i.status === "SOLD" &&
        i.soldAt &&
        new Date(i.soldAt) >= d &&
        new Date(i.soldAt) < end
    );
    const profit = mSold.reduce((s, i) => s + calcProfit(i).profit, 0);
    return { label, profit };
  });

  // Aging inventory
  const aging = items
    .filter((i) => i.status === "LISTED" && i.purchaseDate)
    .map((i) => ({ ...i, days: daysSince(i.purchaseDate) }))
    .sort((a, b) => b.days - a.days)
    .slice(0, 10);

  const gridColor = resolvedTheme === "dark" ? "#292524" : "#f5f5f4";
  const textColor = resolvedTheme === "dark" ? "#78716c" : "#a8a29e";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>

      {/* Banner */}
      <div className="flex items-start gap-3 bg-gradient-to-r from-brand to-brand-hover rounded-xl p-3.5 text-white">
        <span className="text-xl mt-0.5">💾</span>
        <div>
          <p className="font-semibold text-sm">Data is stored on this device.</p>
          <p className="text-xs opacity-90 mt-0.5">Go to Inventory → Export CSV regularly to back up your data.</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2.5">
        <MetricCard label="Profit (30d)" value={fmt(profit30)} positive={profit30 >= 0} />
        <MetricCard label="Revenue (30d)" value={fmt(revenue30)} />
        <MetricCard label="ROI (30d)" value={fmtPct(roi30)} positive={roi30 >= 0} />
        <MetricCard label="Inventory Value" value={fmt(invValue)} />
        <div className="col-span-2">
  <MetricCard
    label="Avg Days to Sell"
    value={avgDays !== null ? `${Math.round(avgDays)}d` : "—"}
    sub={avgDays !== null ? `across ${soldWithDates.length} sold` : "no sales yet"}
  />
</div>
      </div>

      {/* Chart */}
      <Card className="p-4">
        <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-4">Profit — Last 6 Months</p>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={months} barSize={28} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: textColor }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: textColor }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: gridColor }} />
            <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
              {months.map((m, i) => (
                <Cell key={i} fill={m.profit >= 0 ? "#e85d04" : "#ef4444"} fillOpacity={m.profit === 0 ? 0.3 : 1} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Aging inventory */}
      <Card className="p-4">
        <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-3">Aging Inventory</p>
        {aging.length === 0 ? (
          <p className="text-sm text-stone-400 text-center py-4">No active inventory</p>
        ) : (
          <div className="space-y-0">
            {aging.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2.5 border-b border-stone-100 dark:border-stone-800 last:border-0 cursor-pointer hover:opacity-70 transition-opacity"
                onClick={() => router.push(`/inventory/${item.id}`)}
              >
                <span className="text-sm text-stone-700 dark:text-stone-300 flex-1 mr-3 truncate">{item.title}</span>
                <span className={cn(
                  "font-mono text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap",
                  item.days >= 60
                    ? "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                    : item.days >= 30
                    ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                    : "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400"
                )}>
                  {item.days}d
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
