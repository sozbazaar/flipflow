import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { Toaster } from "@/components/Toaster";

export const metadata: Metadata = {
  title: "FlipFlow — Reseller Profit Tracker",
  description: "Track your flips, calculate profit, and grow your reselling business.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#e85d04",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-stone-50 dark:bg-[#0f0e0c] text-stone-900 dark:text-stone-100 min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="flex flex-col min-h-screen">
            <TopBar />
            <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-4 pb-28">
              {children}
            </main>
            <BottomNav />
            <Toaster />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
