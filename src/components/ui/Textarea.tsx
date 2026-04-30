import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ error, className, ...props }, ref) {
    return (
      <div className="flex flex-col gap-1">
        <textarea
          ref={ref}
          className={cn(
            "rounded-md border px-3 py-2 text-sm shadow-sm transition-colors resize-none",
            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
            "placeholder:text-slate-400",
            error
              ? "border-red-400 bg-red-50"
              : "border-slate-300 bg-white hover:border-slate-400",
            className
          )}
          rows={3}
          {...props}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }
);
