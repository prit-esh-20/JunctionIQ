"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { evaluatePasswordStrength } from "@/lib/utils";
import { ApiError } from "@/services/api-client";

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/\d/, "Include at least one number."),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val, "You must accept the prototype terms to continue."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAccount } = useAuth();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const passwordValue = watch("password") || "";
  const strength = evaluatePasswordStrength(passwordValue);

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerAccount(values.fullName, values.email, values.password);
      pushToast({
        variant: "success",
        title: "Account created",
        description: "Welcome to the JunctionIQ control dashboard.",
      });
      router.push("/dashboard");
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.detail);
      } else {
        setServerError(
          "Registration requires the FastAPI backend to be running so accounts are persisted securely. You can start the backend or evaluate with the seeded demo account on the login page."
        );
      }
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#25283A]">Create Operator Account</h2>
        <p className="mt-1 text-sm text-[#686B7D]">
          Register an operator profile via the FastAPI authentication service.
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
          label="Full Name"
          required
          autoComplete="name"
          placeholder="Aarav Mehta"
          error={errors.fullName?.message}
          {...register("fullName")}
        />

        <Input
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          placeholder="operator@citylab.org"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-password" className="text-sm font-semibold text-[#25283A]">
            Password <span className="text-[#D85C65]">*</span>
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              placeholder="Minimum 8 characters with letters & numbers"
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
          {passwordValue.length > 0 && (
            <div className="mt-1 space-y-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className="h-1.5 rounded-full transition-colors"
                    style={{
                      backgroundColor:
                        strength.score >= step
                          ? strength.score >= 3
                            ? "#3C9B75"
                            : strength.score === 2
                              ? "#D99A42"
                              : "#D85C65"
                          : "#DADBE8",
                    }}
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-[#686B7D]">
                Strength: <span className="font-semibold text-[#25283A]">{strength.label}</span>
              </p>
            </div>
          )}
          {errors.password && (
            <p role="alert" className="text-xs font-medium text-[#D85C65]">
              {errors.password.message}
            </p>
          )}
        </div>

        <Input
          label="Confirm Password"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          placeholder="Re-enter password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="flex flex-col gap-1">
          <label className="inline-flex cursor-pointer items-start gap-2.5 text-xs text-[#686B7D]">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-[#DADBE8] accent-[#719DD6]"
              {...register("acceptTerms")}
            />
            <span>
              I understand JunctionIQ is a prototype platform and agree to evaluate it using safety-bounded or demonstration data.
            </span>
          </label>
          {errors.acceptTerms && (
            <p role="alert" className="text-xs font-medium text-[#D85C65]">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[#686B7D]">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[#719DD6] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
