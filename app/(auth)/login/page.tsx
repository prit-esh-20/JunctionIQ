"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { ApiError } from "@/services/api-client";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  remember: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: true,
    },
  });

  const fillDemoCredentials = () => {
    setValue("email", "operator@junctioniq.demo", { shouldValidate: true });
    setValue("password", "JunctionIQ#2026", { shouldValidate: true });
    setServerError(null);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password, values.remember);
      pushToast({
        variant: "success",
        title: "Signed in to JunctionIQ",
        description: "Redirecting to the traffic control dashboard.",
      });
      router.push("/dashboard");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.detail
          : "Unable to sign in. Verify your credentials or use the demo operator credentials when running offline.";
      setServerError(message);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#25283A]">Operator Login</h2>
        <p className="mt-1 text-sm text-[#686B7D]">
          Sign in to monitor junctions, alerts, and adaptive signal simulation.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#D85C65]/40 bg-[#D85C65]/10 px-3.5 py-3 text-xs font-medium text-[#942C34]"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          required
          placeholder="operator@junctioniq.demo"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-password" className="text-sm font-semibold text-[#25283A]">
            Password <span className="text-[#D85C65]">*</span>
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              className="h-11 w-full rounded-xl border border-[#DADBE8] bg-white pr-11 pl-3.5 text-[15px] text-[#25283A] placeholder:text-[#9294A5] focus:border-[#719DD6]"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#686B7D] hover:bg-[#F4F4FA] hover:text-[#25283A]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p role="alert" className="text-xs font-medium text-[#D85C65]">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[#686B7D]">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[#DADBE8] accent-[#719DD6]"
              {...register("remember")}
            />
            <span>Remember me</span>
          </label>
          <Link href="/forgot-password" className="font-semibold text-[#719DD6] hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
          Sign In
        </Button>
      </form>

      <div className="mt-5 rounded-2xl border border-[#DADBE8] bg-[#F4F4FA] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-[#686B7D]">
            <p className="font-semibold text-[#25283A]">Seeded Demo Account</p>
            <p className="mt-0.5">operator@junctioniq.demo / JunctionIQ#2026</p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={fillDemoCredentials}>
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Fill Demo
          </Button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-[#686B7D]">
        Need an operator account?{" "}
        <Link href="/register" className="font-semibold text-[#719DD6] hover:underline">
          Register here
        </Link>
      </p>
    </div>
  );
}
