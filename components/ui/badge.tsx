import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "blue" | "peach" | "success" | "warning" | "danger" | "info";
}

const badgeStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-[#F4F4FA] text-[#686B7D] border-[#DADBE8]",
  blue: "bg-[#8DB9F0]/22 text-[#25283A] border-[#8DB9F0]/60",
  peach: "bg-[#F5B69E]/30 text-[#25283A] border-[#F5B69E]/75",
  success: "bg-[#3C9B75]/12 text-[#276B50] border-[#3C9B75]/35",
  warning: "bg-[#D99A42]/15 text-[#7D5417] border-[#D99A42]/40",
  danger: "bg-[#D85C65]/12 text-[#942C34] border-[#D85C65]/35",
  info: "bg-[#719DD6]/15 text-[#254E82] border-[#719DD6]/35",
};

export function Badge({ className, variant = "neutral", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5",
        badgeStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
