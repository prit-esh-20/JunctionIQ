"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth-service";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setErrorMessage(null);
    setResultMessage(null);
    try {
      const res = await authService.forgotPassword(values.email);
      setResultMessage(res.message);
    } catch {
      setErrorMessage("Unable to process reset request right now. Please try again.");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#25283A]">Reset Password</h2>
        <p className="mt-1 text-sm text-[#686B7D]">
          Enter your registered email address to submit a password reset request.
        </p>
      </div>

      {resultMessage && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#719DD6]/45 bg-[#8DB9F0]/18 p-3.5 text-xs leading-relaxed text-[#25283A]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3C9B75]" />
          <span>{resultMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="mb-4 rounded-xl border border-[#D85C65]/40 bg-[#D85C65]/10 p-3.5 text-xs text-[#942C34]">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          placeholder="operator@junctioniq.demo"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="flex items-start gap-2 rounded-xl border border-[#DADBE8] bg-[#F4F4FA] p-3 text-xs text-[#686B7D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#719DD6]" />
          <span>
            Reset instructions are logged on the FastAPI backend. Email delivery requires configuring an SMTP provider in production.
          </span>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
          Send Reset Request
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#686B7D]">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-[#719DD6] hover:underline">
          Return to login
        </Link>
      </p>
    </div>
  );
}
