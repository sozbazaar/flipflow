"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CalcPanel } from "@/components/CalcPanel";
import { db } from "@/lib/db";
import { genId } from "@/lib/calc";
import { loadSettings } from "@/lib/settings";
import { toast } from "@/components/Toaster";
import type { Item, ItemStatus } from "@/types";
import { Trash2, ArrowLeft } from "lucide-react";

const PLATFORMS = ["ebay", "poshmark", "etsy", "other"];
const STATUSES: ItemStatus[] = ["LISTED", "SOLD", "ARCHIVED"];

interface ItemFormProps {
  existing?: Item;
}

export function ItemForm({ existing }: ItemFormProps) {
  const router = useRouter();
  const isNew = !existing;
  const settings = loadSettings();

  const [form, setForm] = useState<Partial<Item>>(() => {
    if (existing) return { ...existing };
    const platform = settings.defaultPlatform || "ebay";
    const feePercent = settings.defaultFeePercentByPlatform[platform as keyof typeof settings.defaultFeePercentByPlatform] ?? settings.defaultFeePercentFallback;
    return {
      title: "",
      category: "",
      platform,
      sku: "",
      purchaseDate: new Date().toISOString().split("T")[0],
      purchaseCost: undefined,
      status: "LISTED",
      listedPrice: undefined,
      soldPrice: undefined,
      shippingCharged: undefined,
      shippingCost: undefined,
      feePercent,
      feeFlat: undefined,
      notes: "",
    };
  });

  const set = (key: keyof Item, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  // Update fee when platform changes
  const handlePlatformChange = (platform: string) => {
    set("platform", platform);
    const fee = settings.defaultFeePercentByPlatform[platform as keyof typeof settings.defaultFeePercentByPlatform] ?? settings.defaultFeePercentFallback;
    set("feePercent", fee);
  };

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title?.trim()) errs.title = "Title is required";
    if (!form.purchaseCost && form.purchaseCost !== 0) errs.purchaseCost = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    const now = new Date().toISOString();
    const item: Item = {
      ...(form as Item),
      id: existing?.id ?? genId(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      soldAt: form.status === "SOLD" ? (existing?.soldAt ?? now) : undefined,
    };
    if (isNew) await db.items.add(item);
    else await db.items.put(item);
    toast(isNew ? "✅ Item added!" : "✅ Changes saved");
    router.push("/inventory");
  };

  const handleDelete = async () => {
    if (!existing) return;
    if (!confirm("Delete this item? This cannot be undone.")) return;
    await db.items.delete(existing.id);
    toast("🗑️ Item deleted");
    router.push("/inventory");
  };

  const numField = (key: keyof Item, label: string, placeholder?: string) => (
    <Input
      label={label}
      type="number"
      step="0.01"
      min="0"
      placeholder={placeholder ?? "0.00"}
      value={form[key] as number ?? ""}
      onChange={(e) => set(key, e.target.value === "" ? undefined : parseFloat(e.target.value))}
      error={errors[key]}
    />
  );

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Button variant="secondary" size="sm" onClick={() => router.back()} className="p-2">
          <ArrowLeft size={16} />
        </Button>
        <h1 className="text-xl font-extrabold tracking-tight flex-1">
          {isNew ? "Add Item" : "Edit Item"}
        </h1>
        {!isNew && (
          <Button variant="danger" size="sm" onClick={handleDelete}>
            <Trash2 size={14} /> Delete
          </Button>
        )}
      </div>

      {/* Live calc */}
      <CalcPanel item={form} />

      {/* Form */}
      <div className="mt-4 flex flex-col gap-4">
        <Input
          label="Item Title"
          placeholder="Nike Air Max 90 Size 10"
          value={form.title ?? ""}
          onChange={(e) => set("title", e.target.value)}
          error={errors.title}
        />

        <div className="grid grid-cols-2 gap-3">
          <Select label="Platform" value={form.platform ?? "ebay"} onChange={(e) => handlePlatformChange(e.target.value)}>
            {PLATFORMS.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </Select>
          <Input
            label="Category"
            placeholder="Shoes"
            value={form.category ?? ""}
            onChange={(e) => set("category", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Purchase Date"
            type="date"
            value={form.purchaseDate ?? ""}
            onChange={(e) => set("purchaseDate", e.target.value)}
          />
          {numField("purchaseCost", "Purchase Cost ($)", "0.00")}
        </div>

        <Select label="Status" value={form.status ?? "LISTED"} onChange={(e) => set("status", e.target.value as ItemStatus)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>

        <div className="grid grid-cols-2 gap-3">
          {numField("listedPrice", "Listed Price ($)", "79.99")}
          {numField("soldPrice", "Sold Price ($)", "—")}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {numField("shippingCharged", "Shipping Charged ($)", "0.00")}
          {numField("shippingCost", "Shipping Cost ($)", "0.00")}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {numField("feePercent", "Fee %", "12.9")}
          {numField("feeFlat", "Flat Fee ($)", "0.30")}
        </div>

        <Input
          label="SKU (optional)"
          placeholder=""
          value={form.sku ?? ""}
          onChange={(e) => set("sku", e.target.value)}
        />

        <Textarea
          label="Notes"
          placeholder="Condition, source, deal notes…"
          value={form.notes ?? ""}
          onChange={(e) => set("notes", e.target.value)}
        />

        <Button
          size="lg"
          fullWidth
          onClick={handleSave}
          disabled={saving}
          className="mt-2"
        >
          {saving ? "Saving…" : isNew ? "+ Add Item" : "💾 Save Changes"}
        </Button>
      </div>
    </div>
  );
}
