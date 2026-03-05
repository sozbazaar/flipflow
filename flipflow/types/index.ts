export type ItemStatus = "LISTED" | "SOLD" | "ARCHIVED";

export interface Item {
  id: string;
  title: string;
  category: string;
  platform: string;
  sku?: string;
  purchaseDate: string;
  purchaseCost: number;
  status: ItemStatus;
  listedPrice?: number;
  soldPrice?: number;
  shippingCharged?: number;
  shippingCost?: number;
  feePercent?: number;
  feeFlat?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  soldAt?: string;
}

export interface PlatformFees {
  ebay: number;
  poshmark: number;
  etsy: number;
  other: number;
}

export interface Settings {
  defaultFeePercentByPlatform: PlatformFees;
  defaultPlatform: string;
  defaultFeePercentFallback: number;
  currency: string;
}

export interface CalcResult {
  gross: number;
  fees: number;
  shippingCost: number;
  purchaseCost: number;
  profit: number;
  margin: number;
  roi: number;
}
