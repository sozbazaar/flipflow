import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[11px] font-bold tracking-widest uppercase text-stone-500 dark:text-stone-400">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn(
          "w-full bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700",
          "rounded-lg px-3 py-2.5 text-sm text-stone-900 dark:text-stone-100 font-medium",
          "placeholder:text-stone-400 dark:placeholder:text-stone-600",
          "focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20",
          "transition-colors",
          error && "border-red-400 focus:border-red-400 focus:ring-red-400/20",
          className
        )}
        {...props}
      />
      {hint && !error && <p className="text-xs text-stone-400">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export function Select({ label, className, children, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[11px] font-bold tracking-widest uppercase text-stone-500 dark:text-stone-400">
          {label}
        </label>
      )}
      <select
        className={cn(
          "w-full bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700",
          "rounded-lg px-3 py-2.5 text-sm text-stone-900 dark:text-stone-100 font-medium",
          "focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20",
          "transition-colors appearance-none",
          "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-no-repeat bg-[right_12px_center] pr-8",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function Textarea({ label, className, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[11px] font-bold tracking-widest uppercase text-stone-500 dark:text-stone-400">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          "w-full bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-700",
          "rounded-lg px-3 py-2.5 text-sm text-stone-900 dark:text-stone-100",
          "placeholder:text-stone-400 dark:placeholder:text-stone-600",
          "focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20",
          "transition-colors resize-none min-h-[80px]",
          className
        )}
        {...props}
      />
    </div>
  );
}
