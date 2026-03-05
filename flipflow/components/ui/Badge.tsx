import { cn } from "@/lib/utils";
import type { ItemStatus } from "@/types";

const STATUS_STYLES: Record<ItemStatus, string> = {
  LISTED: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  SOLD:   "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  ARCHIVED: "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  return (
    <span className={cn("text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full", STATUS_STYLES[status])}>
      {status}
    </span>
  );
}
