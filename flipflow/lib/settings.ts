import type { Settings } from "@/types";

export const DEFAULT_SETTINGS: Settings = {
  defaultFeePercentByPlatform: {
    ebay: 12.9,
    poshmark: 20,
    etsy: 6.5,
    other: 10,
  },
  defaultPlatform: "ebay",
  defaultFeePercentFallback: 10,
  currency: "USD",
};

const KEY = "flipflow_settings";

export function loadSettings(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}
