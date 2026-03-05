# FlipFlow 🔄

**Mobile-first reseller profit tracker.** Track flips, calculate profit, and grow your reselling business — all stored locally in your browser.

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** for styling
- **next-themes** for Light / Dark / System toggle
- **Dexie (IndexedDB)** for local-first persistence
- **Recharts** for the profit chart
- **Lucide React** for icons

## Features

- 📊 Dashboard with 30-day profit, revenue, ROI, inventory value, avg days to sell
- 📦 Inventory list with search, status + platform filters, quick actions
- ✏️ Add/edit items with a **live profit calculator** (gross → fees → shipping → net profit, margin %, ROI %)
- ⚙️ Settings: per-platform default fee %, default platform, theme
- 💾 Export/import CSV for backup
- 🌙 Light / Dark / System theme toggle
- 📱 Mobile-first, installable as PWA

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. Click **Deploy** — zero config needed

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

## Data Model

All data lives in **IndexedDB** via Dexie — nothing leaves the device. Use **Settings → Export CSV** regularly to back up.

```
Item {
  id, title, category, platform, sku?
  purchaseDate, purchaseCost
  status: LISTED | SOLD | ARCHIVED
  listedPrice?, soldPrice?
  shippingCharged?, shippingCost?
  feePercent?, feeFlat?
  notes?
  createdAt, updatedAt, soldAt?
}
```

## Profit Formula

```
gross  = (soldPrice || listedPrice) + shippingCharged
fees   = gross × (feePercent / 100) + feeFlat
profit = gross − fees − shippingCost − purchaseCost
margin = profit / gross
roi    = profit / purchaseCost
```
