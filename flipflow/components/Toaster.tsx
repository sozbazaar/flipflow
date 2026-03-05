"use client";
import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

interface Toast { id: number; message: string; }
interface ToastCtx { toast: (msg: string, ms?: number) => void; }

const Ctx = createContext<ToastCtx>({ toast: () => {} });
export const useToast = () => useContext(Ctx);

let _toast: (msg: string, ms?: number) => void = () => {};
export const toast = (msg: string, ms?: number) => _toast(msg, ms);

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, ms = 2800) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ms);
  }, []);

  useEffect(() => { _toast = addToast; }, [addToast]);

  return (
    <div className="fixed top-16 right-3 z-[200] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "bg-stone-900 dark:bg-stone-100 text-stone-50 dark:text-stone-900",
            "px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg",
            "animate-in slide-in-from-top-2 fade-in duration-200"
          )}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
