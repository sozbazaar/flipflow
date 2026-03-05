"use client";
import { useState, useEffect } from "react";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "@/lib/settings";
import { exportItemsCSV, parseCSV } from "@/lib/csv";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { toast } from "@/components/Toaster";
import { useTheme } from "next-themes";
import type { Item } from "@/types";
import { useLiveQuery } from "dexie-react-hooks";
import { useRef } from "react";
import { Download, Upload, Sun, Moon, Monitor } from "lucide-react";

const PLATFORMS = [
  { key: "ebay", label: "eBay" },
  { key: "poshmark", label: "Poshmark" },
  { key: "etsy", label: "Etsy" },
  { key: "other", label: "Other" },
] as const;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState(loadSettings);
  const [mounted, setMounted] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const items = useLiveQuery(() => db.items.toArray(), []) ?? [];

  useEffect(() => setMounted(true), []);

  const handleSave = () => {
    saveSettings(settings);
    toast("✅ Settings saved");
  };

  const handleReset = () => {
    if (!confirm("Reset all settings to defaults?")) return;
    saveSettings(DEFAULT_SETTINGS);
    setSettings({ ...DEFAULT_SETTINGS });
    toast("✅ Reset to defaults");
  };

  const handleExport = async () => {
    exportItemsCSV(items);
    toast("✅ CSV exported!");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const parsed = parseCSV(ev.target?.result as string);
      let count = 0;
      for (const item of parsed) {
        if (!item.id || !item.title) continue;
        await db.items.put(item as Item);
        count++;
      }
      toast(`✅ Imported ${count} items`);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleClearAll = async () => {
    if (!confirm("⚠️ This will delete ALL items. Export a CSV backup first. Continue?")) return;
    await db.items.clear();
    toast("🗑️ All data cleared");
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>

      {/* Appearance */}
      <Card className="p-4">
        <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-4">Appearance</p>
        {mounted && (
          <div className="flex gap-2">
            {[
              { value: "light", label: "Light", Icon: Sun },
              { value: "dark", label: "Dark", Icon: Moon },
              { value: "system", label: "System", Icon: Monitor },
            ].map(({ value, label, Icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-lg border-2 text-xs font-semibold transition-all ${
                  theme === value
                    ? "border-brand text-brand bg-brand/5"
                    : "border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Default fees */}
      <Card className="p-4">
        <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-4">Default Platform Fees</p>
        <div className="space-y-3">
          {PLATFORMS.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-stone-700 dark:text-stone-300 w-28">{label}</span>
              <div className="flex items-center gap-1.5 flex-1 max-w-[140px]">
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={settings.defaultFeePercentByPlatform[key] ?? ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      defaultFeePercentByPlatform: {
                        ...s.defaultFeePercentByPlatform,
                        [key]: parseFloat(e.target.value) || 0,
                      },
                    }))
                  }
                  className="text-right"
                />
                <span className="text-sm text-stone-400">%</span>
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-stone-100 dark:border-stone-800">
            <Select
              label="Default Platform"
              value={settings.defaultPlatform}
              onChange={(e) => setSettings((s) => ({ ...s, defaultPlatform: e.target.value }))}
            >
              {PLATFORMS.map(({ key, label }) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <Button size="lg" fullWidth onClick={handleSave}>
        💾 Save Settings
      </Button>
      <Button variant="ghost" fullWidth onClick={handleReset} className="text-stone-400">
        Reset to Defaults
      </Button>

      {/* Data */}
      <Card className="p-4">
        <p className="text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-4">Data & Backup</p>
        <div className="space-y-2">
          <Button variant="secondary" fullWidth onClick={handleExport}>
            <Download size={15} /> Export CSV Backup
          </Button>
          <Button variant="secondary" fullWidth onClick={() => importRef.current?.click()}>
            <Upload size={15} /> Import CSV
          </Button>
          <input ref={importRef} type="file" accept=".csv" className="hidden" onChange={handleImport} />
          <Button variant="danger" fullWidth onClick={handleClearAll}>
            🗑️ Clear All Data
          </Button>
        </div>
      </Card>

      <p className="text-center text-xs text-stone-400 font-mono pb-4">
        FlipFlow v1.0 · {items.length} items · local-first
      </p>
    </div>
  );
}
