"use client";

import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "warning"
              ? TriangleAlert
              : toast.variant === "danger"
                ? AlertCircle
                : Info;

        const iconColor =
          toast.variant === "success"
            ? "text-[#3C9B75]"
            : toast.variant === "warning"
              ? "text-[#D99A42]"
              : toast.variant === "danger"
                ? "text-[#D85C65]"
                : "text-[#719DD6]";

        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#DADBE8] bg-white p-4 shadow-lg"
            )}
          >
            <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", iconColor)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#25283A]">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-xs text-[#686B7D]">{toast.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#9294A5] hover:bg-[#F4F4FA] hover:text-[#25283A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
