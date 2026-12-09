import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "dark" | "secondary" | "peach" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#8DB9F0] text-[#25283A] hover:bg-[#719DD6] hover:text-white border border-[#719DD6]/40 shadow-xs",
  dark: "bg-[#25283A] text-white hover:bg-[#33374F] border border-[#25283A] shadow-xs",
  secondary:
    "bg-white text-[#25283A] hover:bg-[#F4F4FA] border border-[#DADBE8] shadow-2xs",
  peach:
    "bg-[#F5B69E] text-[#25283A] hover:bg-[#EDA387] border border-[#E59B7F] shadow-xs",
  ghost:
    "bg-transparent text-[#25283A] hover:bg-[#E9E8F8]/80 border border-transparent",
  danger:
    "bg-[#D85C65] text-white hover:bg-[#C44C55] border border-[#D85C65] shadow-xs",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-xl font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
