import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, required, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-semibold text-[#25283A]">
            {label}
            {required && <span className="ml-1 text-[#D85C65]" aria-hidden="true">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] text-[#25283A] placeholder:text-[#9294A5] transition-colors",
            error
              ? "border-[#D85C65] focus:border-[#D85C65]"
              : "border-[#DADBE8] hover:border-[#8DB9F0] focus:border-[#719DD6]",
            className
          )}
          {...props}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-[#D85C65]">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-[#686B7D]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";
